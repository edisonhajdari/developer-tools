const express = require('express');
const rateLimit = require('express-rate-limit');
const asyncHandler = require('../utils/asyncHandler');
const authController = require('../controllers/authController');
const linkController = require('../controllers/linkController');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false
});

router.use('/auth', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.post('/auth/login', loginLimiter, asyncHandler(authController.login));
router.post('/auth/logout', asyncHandler(authController.logout));
router.get('/auth/me', requireAdmin, asyncHandler(authController.me));

router.get('/links', asyncHandler(linkController.listPublicLinks));
router.get('/admin/links', requireAdmin, asyncHandler(linkController.listAllLinks));
router.post('/admin/links', requireAdmin, asyncHandler(linkController.createLink));
router.put('/admin/links/:id', requireAdmin, asyncHandler(linkController.updateLink));
router.delete('/admin/links/:id', requireAdmin, asyncHandler(linkController.deleteLink));
router.post('/admin/icons/upload', requireAdmin, asyncHandler(linkController.uploadIcon));

module.exports = router;
