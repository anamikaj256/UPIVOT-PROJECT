const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../logger');
// UPDATED: include authRequired
const { COOKIE_NAME, authRequired } = require('../middleware/auth');

const router = express.Router();

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN = '7d'
} = process.env;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  logger.warn('GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET not set - Google OAuth will not work until configured.');
}

/**
 * Build Google OAuth consent screen URL and redirect user there.
 */
router.get('/google', (req, res) => {
  try {
    const clientId = GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).send('Google OAuth is not configured on the server.');
    }

    const redirectUri = GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/auth/google/callback`;
    const scope = [
      'openid',
      'email',
      'profile'
    ].join(' ');

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope,
      access_type: 'offline',
      prompt: 'consent'
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    return res.redirect(authUrl);
  } catch (err) {
    logger.error('Error building Google auth URL:', err);
    return res.status(500).json({ error: 'Failed to start Google OAuth' });
  }
});

/**
 * OAuth callback - exchange code for tokens, verify id_token, create/find user, sign JWT cookie and redirect.
 */
router.get('/google/callback', async (req, res) => {
  try {
    const code = req.query.code;
    if (!code) {
      logger.warn('Google callback called without code');
      return res.status(400).send('Missing code parameter from Google');
    }

    const redirectUri = GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/auth/google/callback`;
    const client = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, redirectUri);

    // Exchange authorization code for tokens
    const { tokens } = await client.getToken(code);
    if (!tokens || !tokens.id_token) {
      logger.error('No id_token returned from Google token exchange', { tokens });
      return res.status(500).send('Failed to obtain tokens from Google');
    }

    // Verify id_token and extract profile
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    if (!payload) {
      logger.error('Failed to verify id_token - empty payload');
      return res.status(500).send('Failed to verify Google identity token');
    }

    const googleId = payload.sub;
    const email = payload.email;
    const name = payload.name || '';
    const avatar = payload.picture || '';
    const emailVerified = payload.email_verified === true || payload.email_verified === 'true';

    if (!googleId || !email) {
      logger.error('Google payload missing required fields', { payload });
      return res.status(400).send('Google profile did not contain required fields');
    }

    // Upsert user in MongoDB
    const update = {
      googleId,
      email,
      name,
      avatar,
      updatedAt: new Date()
    };

    // If emailVerified, we can mark it or set other flags (not modeled here)
    const options = { new: true, upsert: true, setDefaultsOnInsert: true };

    const user = await User.findOneAndUpdate(
      { $or: [{ googleId }, { email }] },
      { $set: update, $setOnInsert: { createdAt: new Date() } },
      options
    );

    if (!user) {
      logger.error('Failed to create or find user after Google sign-in', { googleId, email });
      return res.status(500).send('Failed to create user');
    }

    // Sign JWT
    if (!JWT_SECRET) {
      logger.error('JWT_SECRET is not configured - cannot sign token');
      return res.status(500).send('Server JWT misconfiguration');
    }

    const tokenPayload = { sub: user._id.toString(), email: user.email, role: user.role || 'user' };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    // Set cookie (7 days) - ensure secure:true in production (HTTPS)
    const cookieMaxAge = (() => {
      // try to parse days if JWT_EXPIRES_IN like '7d', otherwise fallback to 7 days
      const match = String(JWT_EXPIRES_IN).match(/^(\d+)\s*d$/i);
      if (match) {
        return Number(match[1]) * 24 * 60 * 60 * 1000;
      }
      // default 7 days
      return 7 * 24 * 60 * 60 * 1000;
    })();

    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: cookieMaxAge
    });

    // redirect to frontend dashboard
    const frontendRedirect = 'http://localhost:5173/dashboard';
    return res.redirect(frontendRedirect);
  } catch (err) {
    // If google-auth-library throws a specific error, log it (avoid leaking stack to client)
    logger.error('Google OAuth callback error:', err);
    // Try to clear any cookie that might have been set
    try { res.clearCookie(COOKIE_NAME); } catch (e) { /* ignore */ }

    // For browser flows redirecting to frontend with an error can be helpful:
    // return res.redirect(`http://localhost:3000/login?error=${encodeURIComponent('oauth_failed')}`);
    // But here return 500 with minimal message:
    return res.status(500).json({ error: 'Google OAuth failed' });
  }
});

/* ----------------------------
   Added routes: logout & me
   Placed AFTER the Google routes above
   ---------------------------- */

// POST /auth/logout
router.post('/logout', (req, res) => {
  try {
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });
    return res.json({ ok: true });
  } catch (err) {
    // non-fatal — still respond success to frontend to clear client state
    console.error('Logout error:', err);
    try { res.clearCookie(COOKIE_NAME); } catch (e) { /* ignore */ }
    return res.json({ ok: true });
  }
});

// GET /auth/me
// Protected endpoint that returns minimal user info if the cookie/JWT is valid
router.get('/me', authRequired, (req, res) => {
  try {
    const { _id, email, name, avatar, role } = req.user;
    return res.json({ user: { _id, email, name, avatar, role } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to read user' });
  }
});

module.exports = router;
