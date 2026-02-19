const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.render('landing', { title: 'Developer Tools Landing Page' });
});

router.get('/admin', (req, res) => {
  res.render('admin', { title: 'Admin - Developer Tools' });
});

module.exports = router;
