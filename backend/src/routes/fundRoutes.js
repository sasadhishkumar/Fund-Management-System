const express = require('express');
const router = express.Router();
const { getFundBalance, getFundStats } = require('../controllers/fundController');
const { authenticate, isViewerOrAdmin } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Routes accessible by both admin and viewer
router.get('/balance', isViewerOrAdmin, getFundBalance);
router.get('/stats', isViewerOrAdmin, getFundStats);

module.exports = router;
