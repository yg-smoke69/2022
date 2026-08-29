'use strict';

const { authManager } = require('@auth/shared');

module.exports = function registerDirectAuthRoutes(app) {
  // 1. Direct User Login
  app.post('/auth/user-login', async (req, res) => {
    try {
      const { username, password, redirect_uri } = req.body || {};
      const result = await authManager.loginUser({ username, password });

      if (!result.ok) {
        return res.status(400).json(result);
      }

      const redirectUrl = await authManager.buildGameRedirect({
        user: result.user,
        redirectUri: redirect_uri || 'fbconnect://success',
        ip: req.ip
      });

      return res.json({
        ok: true,
        redirect_url: redirectUrl,
        user: result.user
      });
    } catch (err) {
      req.log && req.log.error({ err }, 'login error');
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 2. User Register with 24h Key
  app.post('/auth/user-register', async (req, res) => {
    try {
      const { username, password, key_code, redirect_uri } = req.body || {};
      const result = await authManager.registerUser({
        username,
        password,
        keyCode: key_code,
        ip: req.ip
      });

      if (!result.ok) {
        return res.status(400).json(result);
      }

      const redirectUrl = await authManager.buildGameRedirect({
        user: result.user,
        redirectUri: redirect_uri || 'fbconnect://success',
        ip: req.ip
      });

      return res.json({
        ok: true,
        redirect_url: redirectUrl,
        user: result.user
      });
    } catch (err) {
      req.log && req.log.error({ err }, 'register error');
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 3. Renew User Key
  app.post('/auth/user-renew', async (req, res) => {
    try {
      const { username, key_code } = req.body || {};
      const result = await authManager.renewUserWithKey({
        username,
        keyCode: key_code
      });

      if (!result.ok) {
        return res.status(400).json(result);
      }

      return res.json(result);
    } catch (err) {
      req.log && req.log.error({ err }, 'renew error');
      return res.status(500).json({ ok: false, error: err.message });
    }
  });
};
