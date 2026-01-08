const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');
const { authenticate, isAdmin, isViewerOrAdmin } = require('../middleware/auth');
const { transactionValidation, uuidValidation } = require('../middleware/validators');

// All routes require authentication
router.use(authenticate);

// Routes accessible by both admin and viewer
router.get('/', isViewerOrAdmin, getTransactions);
router.get('/:id', isViewerOrAdmin, uuidValidation, getTransaction);

// Admin-only routes
router.post('/', isAdmin, transactionValidation, createTransaction);
router.put('/:id', isAdmin, uuidValidation, updateTransaction);
router.delete('/:id', isAdmin, uuidValidation, deleteTransaction);

module.exports = router;
