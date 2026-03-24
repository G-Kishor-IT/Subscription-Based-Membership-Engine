const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const plansController = require('../controllers/plans');

router.get('/plans', plansController.getPlans);
router.post('/subscribe', auth, plansController.subscribe);
router.get('/user/subscription', auth, plansController.getUserSubscription);
router.put('/change-plan', auth, plansController.changePlan);

module.exports = router;