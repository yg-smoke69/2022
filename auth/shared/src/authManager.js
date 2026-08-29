'use strict';

const crypto = require('crypto');
const config = require('./config');
const { logger } = require('./logger');
const { connect } = require('./pg');
const { generateOpenId, nextUid, withUidRetry } = require('./ids');
const { issueTokens } = require('./tokens');
const { buildSignedRequest } = require('./signed-request');

const GRANTED_SCOPES = 'user_friends%2Cemail%2Copenid%2Cpublic_profile%2Cbasic_info';
const DATA_ACCESS_OFFSET_SECONDS = 5_183_716;

// Password Hashing
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

// Generate human-friendly key format: FF-XXXX-XXXX-XXXX
function generateKeyCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `FF-${block(4)}-${block(4)}-${block(4)}`;
}

class AuthManager {
  constructor() {
    this.schema = config.PG_SCHEMA || 'auth';
  }

  async _getPool() {
    const { pool, schema } = await connect();
    this.schema = schema;
    return pool;
  }

  // --- KEY OPERATIONS -------------------------------------------------------

  async generateKey({ durationHours = 24, createdBy = 'portal', note = '' } = {}) {
    const pool = await this._getPool();
    const keyCode = generateKeyCode();
    const duration = Math.max(1, Number(durationHours) || 24);

    await pool.query(
      `INSERT INTO ${this.schema}.keys (key_code, duration_hours, status, created_by, note)
       VALUES ($1, $2, 'active', $3, $4)`,
      [keyCode, duration, createdBy, note || null]
    );

    return {
      key_code: keyCode,
      duration_hours: duration,
      status: 'active',
      created_by: createdBy
    };
  }

  async validateKey(keyCode) {
    if (!keyCode || !String(keyCode).trim()) return { valid: false, error: 'Key is required' };
    const code = String(keyCode).trim().toUpperCase();
    const pool = await this._getPool();

    const { rows } = await pool.query(
      `SELECT * FROM ${this.schema}.keys WHERE UPPER(key_code) = $1`,
      [code]
    );

    if (!rows.length) {
      return { valid: false, error: 'Invalid or non-existent key' };
    }

    const key = rows[0];
    if (key.status === 'used') {
      return { valid: false, error: `Key has already been used by ${key.used_by_username || 'another player'}` };
    }
    if (key.status === 'revoked') {
      return { valid: false, error: 'Key has been revoked by an administrator' };
    }

    return { valid: true, key };
  }

  async claimKey(keyCode, username) {
    const check = await this.validateKey(keyCode);
    if (!check.valid) return check;

    const pool = await this._getPool();
    const code = String(keyCode).trim().toUpperCase();

    await pool.query(
      `UPDATE ${this.schema}.keys
       SET status = 'used', used_by_username = $2, used_at = now()
       WHERE UPPER(key_code) = $1`,
      [code, username]
    );

    return { valid: true, duration_hours: check.key.duration_hours };
  }

  async listKeys({ page = 1, limit = 50, search = '', status = 'all' } = {}) {
    const pool = await this._getPool();
    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(100, Math.max(1, Number(limit) || 50));
    const offset = (p - 1) * l;

    let query = `SELECT * FROM ${this.schema}.keys WHERE 1=1`;
    let countQuery = `SELECT COUNT(*) as total FROM ${this.schema}.keys WHERE 1=1`;
    const params = [];
    let idx = 1;

    if (search && String(search).trim()) {
      const s = `%${String(search).trim().toUpperCase()}%`;
      query += ` AND (UPPER(key_code) LIKE $${idx} OR UPPER(used_by_username) LIKE $${idx} OR UPPER(note) LIKE $${idx})`;
      countQuery += ` AND (UPPER(key_code) LIKE $${idx} OR UPPER(used_by_username) LIKE $${idx} OR UPPER(note) LIKE $${idx})`;
      params.push(s);
      idx++;
    }

    if (status && status !== 'all') {
      query += ` AND status = $${idx}`;
      countQuery += ` AND status = $${idx}`;
      params.push(status);
      idx++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    const pageParams = [...params, l, offset];

    const { rows } = await pool.query(query, pageParams);
    const countRes = await pool.query(countQuery, params);
    const total = countRes.rows[0] ? Number(countRes.rows[0].total) : 0;

    return {
      total,
      page: p,
      limit: l,
      totalPages: Math.ceil(total / l) || 1,
      keys: rows
    };
  }

  async revokeKey(keyCode) {
    const pool = await this._getPool();
    const code = String(keyCode).trim().toUpperCase();
    const res = await pool.query(
      `UPDATE ${this.schema}.keys SET status = 'revoked' WHERE UPPER(key_code) = $1`,
      [code]
    );
    return res.rowCount > 0;
  }

  // --- USER AUTHENTICATION & REGISTRATION -----------------------------------

  async registerUser({ username, password, keyCode, isVip = false, ip = '127.0.0.1' }) {
    const u = String(username || '').trim().toLowerCase();
    const p = String(password || '');

    if (!u || u.length < 3 || u.length > 20) {
      return { ok: false, error: 'Username must be between 3 and 20 characters' };
    }
    if (!/^[a-zA-Z0-9_]+$/.test(u)) {
      return { ok: false, error: 'Username can only contain letters, numbers, and underscores' };
    }
    if (!p || p.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters' };
    }

    let durationHours = 0;
    if (!isVip) {
      if (!keyCode) {
        return { ok: false, error: 'An access key is required to create a free account' };
      }
      const keyCheck = await this.validateKey(keyCode);
      if (!keyCheck.valid) return { ok: false, error: keyCheck.error };
      durationHours = keyCheck.key.duration_hours;
    }

    const pool = await this._getPool();

    // Check if username already exists
    const existing = await pool.query(
      `SELECT id FROM ${this.schema}.users WHERE LOWER(username) = $1`,
      [u]
    );
    if (existing.rows.length > 0) {
      return { ok: false, error: 'Username is already taken' };
    }

    // Allocate identity & hash credentials
    const salt = generateSalt();
    const passwordHash = hashPassword(p, salt);
    const openId = generateOpenId();
    const now = Date.now();
    const accessUntil = isVip ? 0 : (now + durationHours * 3600 * 1000);

    // Create user in transaction across users, guests, and accounts
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Next UID
      const uidRes = await client.query(`SELECT COALESCE(MAX(uid), 10000000) + 1 AS next_uid FROM ${this.schema}.guests`);
      const uid = Number(uidRes.rows[0].next_uid);

      // 2. Insert users row
      await client.query(
        `INSERT INTO ${this.schema}.users
           (username, password_hash, salt, open_id, uid, is_vip, access_until, created_at, last_login_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, now(), now())`,
        [u, passwordHash, salt, openId, uid, isVip, accessUntil]
      );

      // 3. Insert guests row
      await client.query(
        `INSERT INTO ${this.schema}.guests
           (open_id, uid, dc_id, dc_handle, dc_email, renovation, registered_at, registered_ip)
         VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7)`,
        [openId, uid, `user_${u}`, u, `${u}@game.local`, new Date(now).toISOString(), ip]
      );

      // 4. Insert accounts row
      await client.query(
        `INSERT INTO ${this.schema}.accounts
           (open_id, uid, nickname, banned, authorized, created_at)
         VALUES ($1, $2, $3, FALSE, TRUE, $4)`,
        [openId, uid, username, new Date(now).toISOString()]
      );

      // 5. Claim key if used
      if (keyCode && !isVip) {
        await client.query(
          `UPDATE ${this.schema}.keys
           SET status = 'used', used_by_username = $2, used_at = now()
           WHERE UPPER(key_code) = $1`,
          [String(keyCode).trim().toUpperCase(), u]
        );
      }

      await client.query('COMMIT');

      logger.info(`[authManager] registered user '${u}' uid=${uid} (VIP=${isVip}, accessUntil=${accessUntil})`);

      return {
        ok: true,
        user: {
          username: u,
          uid,
          open_id: openId,
          is_vip: isVip,
          access_until: accessUntil
        }
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async loginUser({ username, password }) {
    const u = String(username || '').trim().toLowerCase();
    const p = String(password || '');

    if (!u || !p) return { ok: false, error: 'Username and password are required' };
    const pool = await this._getPool();

    const { rows } = await pool.query(
      `SELECT * FROM ${this.schema}.users WHERE LOWER(username) = $1`,
      [u]
    );

    if (!rows.length) {
      return { ok: false, error: 'Invalid username or password' };
    }

    const user = rows[0];
    const computedHash = hashPassword(p, user.salt);
    if (computedHash !== user.password_hash) {
      return { ok: false, error: 'Invalid username or password' };
    }

    // Check account ban in auth.accounts
    const accRes = await pool.query(
      `SELECT banned, ban_reason FROM ${this.schema}.accounts WHERE open_id = $1`,
      [user.open_id]
    );
    if (accRes.rows.length && accRes.rows[0].banned) {
      return {
        ok: false,
        error: 'BANNED',
        message: `Account is suspended: ${accRes.rows[0].ban_reason || 'Administrative Ban'}`
      };
    }

    const now = Date.now();
    const isVip = Boolean(user.is_vip);
    const accessUntil = Number(user.access_until) || 0;

    // Check subscription / key status
    if (!isVip && now > accessUntil) {
      return {
        ok: false,
        error: 'EXPIRED',
        username: user.username,
        access_until: accessUntil,
        message: 'Your 24-hour access key has expired. Please enter a key to renew your account.'
      };
    }

    // Update last login timestamp
    await pool.query(
      `UPDATE ${this.schema}.users SET last_login_at = now() WHERE id = $1`,
      [user.id]
    );

    return {
      ok: true,
      user: {
        username: user.username,
        uid: Number(user.uid),
        open_id: user.open_id,
        is_vip: isVip,
        access_until: accessUntil
      }
    };
  }

  async renewUserWithKey({ username, keyCode }) {
    const u = String(username || '').trim().toLowerCase();
    if (!u) return { ok: false, error: 'Username is required' };
    if (!keyCode) return { ok: false, error: 'Key is required' };

    const pool = await this._getPool();
    const userRes = await pool.query(
      `SELECT * FROM ${this.schema}.users WHERE LOWER(username) = $1`,
      [u]
    );
    if (!userRes.rows.length) {
      return { ok: false, error: 'Player account not found' };
    }

    const user = userRes.rows[0];
    const keyClaim = await this.claimKey(keyCode, u);
    if (!keyClaim.valid) return { ok: false, error: keyClaim.error };

    const now = Date.now();
    const currentAccess = Number(user.access_until) || 0;
    // If still active, extend current; if expired, start from now
    const baseTime = (currentAccess > now) ? currentAccess : now;
    const newAccessUntil = baseTime + (keyClaim.duration_hours * 3600 * 1000);

    await pool.query(
      `UPDATE ${this.schema}.users SET access_until = $1 WHERE id = $2`,
      [newAccessUntil, user.id]
    );

    logger.info(`[authManager] renewed account '${u}' +${keyClaim.duration_hours}h (until ${newAccessUntil})`);

    return {
      ok: true,
      username: user.username,
      uid: Number(user.uid),
      open_id: user.open_id,
      is_vip: user.is_vip,
      access_until: newAccessUntil,
      message: `Account renewed successfully! +${keyClaim.duration_hours} Hours Access added.`
    };
  }

  async setVipStatus(usernameOrUid, isVip) {
    const pool = await this._getPool();
    const isNum = Number(usernameOrUid);
    let res;
    if (Number.isInteger(isNum) && isNum > 0) {
      res = await pool.query(
        `UPDATE ${this.schema}.users SET is_vip = $1 WHERE uid = $2`,
        [Boolean(isVip), isNum]
      );
    } else {
      res = await pool.query(
        `UPDATE ${this.schema}.users SET is_vip = $1 WHERE LOWER(username) = $2`,
        [Boolean(isVip), String(usernameOrUid).trim().toLowerCase()]
      );
    }
    return res.rowCount > 0;
  }

  // --- GAME LAUNCH REDIRECT BUILDER -----------------------------------------

  async buildGameRedirect({ user, redirectUri = 'fbconnect://success', ip = '127.0.0.1' }) {
    const pool = await this._getPool();
    const guestsRepo = {
      updateTokens: async (openId, tokens) => {
        await pool.query(
          `UPDATE ${this.schema}.guests
           SET access_token=$2, refresh_token=$3, access_expiry=$4, refresh_expiry=$5,
               create_time=$6, last_login=$7, last_ip=$8
           WHERE open_id=$1`,
          [
            openId, tokens.access_token, tokens.refresh_token, tokens.access_expiry,
            tokens.refresh_expiry, tokens.create_time, new Date(tokens.create_time * 1000).toISOString(),
            ip
          ]
        );
      }
    };

    const tokenSet = await issueTokens(guestsRepo, user.open_id, { ip });
    const signedRequest = buildSignedRequest({
      uid: user.uid,
      accessToken: tokenSet.access_token,
      appId: config.APP_ID,
      appSecret: config.APP_SECRET,
      issuedAt: tokenSet.create_time,
    });

    const dataAccessExpiry = tokenSet.create_time + DATA_ACCESS_OFFSET_SECONDS;
    const redirectUrl =
      `${redirectUri}#granted_scopes=${GRANTED_SCOPES}` +
      `&denied_scopes=` +
      `&signed_request=${signedRequest}` +
      `&access_token=${tokenSet.access_token}` +
      `&data_access_expiration_time=${dataAccessExpiry}` +
      `&expires_in=1296000`;

    return redirectUrl;
  }

  // --- SERVER SETTINGS (Admin-Configurable) ----------------------------------

  // Get a single setting value by key. Returns defaultValue if not found.
  async getSetting(key, defaultValue = null) {
    try {
      const pool = await this._getPool();
      const { rows } = await pool.query(
        `SELECT value FROM ${this.schema}.settings WHERE key = $1`,
        [key]
      );
      return rows.length ? rows[0].value : defaultValue;
    } catch (err) {
      logger.warn(`[authManager] getSetting failed for key="${key}": ${err.message}`);
      return defaultValue;
    }
  }

  // Set/update a setting value by key (upsert).
  async setSetting(key, value) {
    const pool = await this._getPool();
    await pool.query(
      `INSERT INTO ${this.schema}.settings (key, value, updated_at)
       VALUES ($1, $2, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [key, String(value)]
    );
    logger.info(`[authManager] setting updated: ${key} = ${String(value).slice(0, 100)}`);
    return true;
  }

  // Get all settings as a plain object { key: value }
  async getAllSettings() {
    const pool = await this._getPool();
    const { rows } = await pool.query(`SELECT key, value, updated_at FROM ${this.schema}.settings ORDER BY key`);
    const result = {};
    for (const row of rows) {
      result[row.key] = { value: row.value, updated_at: row.updated_at };
    }
    return result;
  }
}

const authManager = new AuthManager();

module.exports = {
  AuthManager,
  authManager,
  hashPassword,
  generateKeyCode
};
