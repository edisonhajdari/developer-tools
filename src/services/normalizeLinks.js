const Link = require('../models/Link');

async function normalizeLinks() {
  const [missingDescription, nullDescription, legacyOrder] = await Promise.all([
    Link.updateMany({ description: { $exists: false } }, { $set: { description: '' } }),
    Link.updateMany({ description: null }, { $set: { description: '' } }),
    Link.updateMany({ order: { $exists: true } }, { $unset: { order: '' } })
  ]);

  const changed =
    (missingDescription.modifiedCount || 0) +
    (nullDescription.modifiedCount || 0) +
    (legacyOrder.modifiedCount || 0);

  if (changed > 0) {
    console.log(`Normalized links collection (${changed} updates)`);
  }
}

module.exports = { normalizeLinks };
