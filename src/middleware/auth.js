const jwt = require('jsonwebtoken');
const config = require('../config/env');

function requireAdmin(req, res, next) {
  const token = req.cookies?.session;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

module.exports = { requireAdmin };
