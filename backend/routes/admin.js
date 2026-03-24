const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const adminController = require('../controllers/admin');

router.get('/users', auth, adminAuth, adminController.getUsers);
router.get('/subscriptions', auth, adminAuth, adminController.getSubscriptions);
router.get('/revenue', auth, adminAuth, adminController.getRevenue);

module.exports = router;