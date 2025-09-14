const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_NAME = 'upivot_sid';
const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_secure_secret';

async function authRequired(req, res, next) {
  try {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (!token) return res.status(401).json({ error: 'Authentication required' });

    const payload = jwt.verify(token, JWT_SECRET);
    // attach user minimal info (you can fetch from DB if needed)
    const user = await User.findById(payload.sub).select('-__v');
    if (!user) return res.status(401).json({ error: 'Invalid user' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { authRequired, COOKIE_NAME };
