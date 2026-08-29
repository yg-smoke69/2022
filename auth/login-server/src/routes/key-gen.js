'use strict';

const { authManager, createRateLimiter } = require('@auth/shared');
const renderKeyPortalPage = require('../views/key-portal');

module.exports = function registerKeyGenRoutes(app) {
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 15,
    blockMs: 2 * 60_000,
  });

  // 1. Render Public Key Generator Webpage
  app.get('/get-key', (req, res) => {
    res.type('html').send(renderKeyPortalPage());
  });

  app.get('/key', (req, res) => {
    res.type('html').send(renderKeyPortalPage());
  });

  // 2. Public API endpoint to mint a 24-Hour Access Key
  app.post('/api/keys/generate-public', rateLimit, async (req, res) => {
    try {
      const key = await authManager.generateKey({
        durationHours: 24,
        createdBy: 'portal',
        note: `Public Generator (IP: ${req.ip})`
      });

      return res.json({
        ok: true,
        key_code: key.key_code,
        duration_hours: 24
      });
    } catch (err) {
      req.log && req.log.error({ err }, 'public key gen error');
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 3. Public endpoint — returns the current key generator URL for the in-game login page.
  //    The login page fetches this to show the correct ad-shortener link dynamically.
  app.get('/api/settings/key-gen-url', async (req, res) => {
    try {
      const url = await authManager.getSetting('key_gen_url', '/get-key');
      return res.json({ ok: true, url });
    } catch (err) {
      return res.json({ ok: true, url: '/get-key' }); // safe fallback
    }
  });
};
