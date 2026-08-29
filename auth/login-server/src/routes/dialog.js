'use strict';

const {
  createRateLimiter,
  asyncHandler,
} = require('@auth/shared');
const renderCustomLoginPage = require('../views/custom-login');
const renderFake503 = require('../views/fake-503');

const ALLOWED_REDIRECT_URIS = new Set(['fbconnect://success']);
const DEFAULT_REDIRECT_URI = 'fbconnect://success';

function normalizeRedirectUri(uri) {
  return ALLOWED_REDIRECT_URIS.has(uri) ? uri : DEFAULT_REDIRECT_URI;
}

module.exports = function registerDialogRoutes(app) {
  const rateLimit = createRateLimiter({
    windowMs: 60_000,
    max: 30,
    blockMs: 5 * 60_000,
  });

  const paths = ['/dialog/oauth', '/v:version/dialog/oauth'];

  const handler = asyncHandler(async (req, res) => {
    const clientId = req.query.client_id;
    const redirectUriRaw = req.query.redirect_uri;
    const prefilledKey = String(req.query.key || '').slice(0, 30);

    // Reject casual scanners without the expected parameters
    if (!clientId || !redirectUriRaw) {
      req.log && req.log.warn(
        { have_client_id: !!clientId, have_redirect_uri: !!redirectUriRaw },
        'dialog probe rejected'
      );
      res.status(503).type('html').send(renderFake503());
      return;
    }

    const redirectUri = normalizeRedirectUri(String(redirectUriRaw));

    req.log && req.log.info(
      { client_id: String(clientId).slice(0, 30), redirect_uri: redirectUri },
      'custom login dialog rendered'
    );

    // Render the custom Username/Password + 24h Key login portal
    res.status(200).type('html').send(
      renderCustomLoginPage({ redirectUri, initialKey: prefilledKey })
    );
  });

  for (const p of paths) app.get(p, rateLimit, handler);
};
