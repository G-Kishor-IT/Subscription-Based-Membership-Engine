const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const contentController = require('../controllers/content');

router.get('/content', auth, contentController.getContent);
router.get('/content/:id', auth, contentController.getContentById);
router.post('/admin/add-content', auth, adminAuth, contentController.addContent);
router.delete('/admin/content/:id', auth, adminAuth, contentController.deleteContent);

module.exports = router;