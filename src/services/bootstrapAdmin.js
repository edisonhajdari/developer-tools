const bcrypt = require('bcryptjs');
const AdminUser = require('../models/AdminUser');
const config = require('../config/env');

async function bootstrapAdmin() {
  const existing = await AdminUser.findOne({ username: config.adminUsername });
  if (existing) {
    return;
  }

  const passwordHash = await bcrypt.hash(config.adminPassword, 12);
  await AdminUser.create({
    username: config.adminUsername,
    passwordHash,
    role: 'admin'
  });
  console.log(`Bootstrapped admin user: ${config.adminUsername}`);
}

module.exports = { bootstrapAdmin };
