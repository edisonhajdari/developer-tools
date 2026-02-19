const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const config = require('../config/env');
const { loginSchema } = require('../utils/validators');

function buildCookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/',
    maxAge: 8 * 60 * 60 * 1000
  };
}

async function login(req, res) {
  const { error, value } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const admin = await AdminUser.findOne({ username: value.username });
  if (!admin) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const validPassword = await bcrypt.compare(value.password, admin.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { sub: admin.id, username: admin.username, role: admin.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  res.cookie('session', token, buildCookieOptions());
  return res.json({ message: 'Login successful' });
}

function logout(req, res) {
  res.clearCookie('session', {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/'
  });
  res.set('Cache-Control', 'no-store');
  return res.json({ message: 'Logged out' });
}

function me(req, res) {
  res.set('Cache-Control', 'no-store');
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  return res.json({ username: req.user.username, role: req.user.role });
}

module.exports = { login, logout, me };
