const express = require('express');
const router = express.Router();
const {
  getSellerDashboard,
  getSellerCredibility,
  getSellerReviews,
  createDispute,
  getSellerDisputes
} = require('../controllers/sellerController');
const { getSellerAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All seller routes strictly require seller role
router.use(protect, authorize('seller'));

router.get('/dashboard', getSellerDashboard);
router.get('/analytics', getSellerAnalytics);
router.get('/credibility', getSellerCredibility);
router.get('/reviews', getSellerReviews);
router.post('/disputes', createDispute);
router.get('/disputes', getSellerDisputes);

module.exports = router;
