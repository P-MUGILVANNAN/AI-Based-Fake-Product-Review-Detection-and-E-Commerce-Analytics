const express = require('express');
const router = express.Router();
const {
  getFlaggedReviews,
  moderateReview,
  getSellers,
  updateSellerStatus,
  getDisputes,
  resolveDispute,
  getUsers,
  updateUserStatus,
  getAdminProducts,
  updateProductStatus
} = require('../controllers/adminController');
const {
  getAdminAnalytics,
  getModelPerformance,
  getAuditLogs,
  exportAdminCsv
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes strictly require admin role
router.use(protect, authorize('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/model-performance', getModelPerformance);
router.get('/audit-logs', getAuditLogs);
router.get('/export-csv', exportAdminCsv);

router.get('/reviews/flagged', getFlaggedReviews);
router.patch('/reviews/:id/moderate', moderateReview);

router.get('/sellers', getSellers);
router.patch('/sellers/:id/status', updateSellerStatus);

router.get('/disputes', getDisputes);
router.patch('/disputes/:id/resolve', resolveDispute);

router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

router.get('/products', getAdminProducts);
router.patch('/products/:id/status', updateProductStatus);

module.exports = router;
