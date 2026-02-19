const fs = require('fs/promises');
const path = require('path');
const app = require('./app');
const config = require('./config/env');
const { connectDb } = require('./config/db');
const { bootstrapAdmin } = require('./services/bootstrapAdmin');
const { normalizeLinks } = require('./services/normalizeLinks');

async function start() {
  try {
    await fs.mkdir(path.join(process.cwd(), 'uploads', 'icons'), { recursive: true });
    await connectDb();
    await bootstrapAdmin();
    await normalizeLinks();

    app.listen(config.port, () => {
      console.log(`Server listening on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
