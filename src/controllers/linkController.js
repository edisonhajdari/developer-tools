const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const Link = require('../models/Link');
const { iconUploadSchema, linkSchema } = require('../utils/validators');

const uploadDir = path.join(process.cwd(), 'uploads', 'icons');
const MIME_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg'
};
const MAX_ICON_BYTES = 1024 * 1024;

async function listPublicLinks(req, res) {
  const links = await Link.find({ isActive: true }).sort({ createdAt: -1 });
  return res.json(links);
}

async function listAllLinks(req, res) {
  const links = await Link.find().sort({ createdAt: -1 });
  return res.json(links);
}

async function createLink(req, res) {
  const { error, value } = linkSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const link = await Link.create(value);
  return res.status(201).json(link);
}

async function updateLink(req, res) {
  const { error, value } = linkSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const link = await Link.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true
  });

  if (!link) {
    return res.status(404).json({ message: 'Link not found' });
  }
  return res.json(link);
}

async function deleteLink(req, res) {
  const link = await Link.findByIdAndDelete(req.params.id);
  if (!link) {
    return res.status(404).json({ message: 'Link not found' });
  }
  return res.status(204).send();
}

async function uploadIcon(req, res) {
  const { error, value } = iconUploadSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const [, mimeType, base64Payload] = value.fileData.match(
    /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/
  );
  const extension = MIME_EXTENSIONS[mimeType];
  if (!extension) {
    return res.status(400).json({ message: 'Unsupported image type' });
  }

  const fileBuffer = Buffer.from(base64Payload, 'base64');
  if (fileBuffer.length === 0 || fileBuffer.length > MAX_ICON_BYTES) {
    return res.status(400).json({ message: 'Icon size must be 1MB or less' });
  }

  await fs.mkdir(uploadDir, { recursive: true });
  const safePrefix = value.filename.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 40) || 'icon';
  const fileName = `${Date.now()}-${safePrefix}-${crypto.randomBytes(4).toString('hex')}.${extension}`;
  const filePath = path.join(uploadDir, fileName);
  await fs.writeFile(filePath, fileBuffer, { flag: 'wx' });

  const publicPath = `/public/uploads/icons/${fileName}`;
  return res.status(201).json({ icon: `upload:${publicPath}`, url: publicPath });
}

module.exports = {
  listPublicLinks,
  listAllLinks,
  createLink,
  updateLink,
  deleteLink,
  uploadIcon
};
