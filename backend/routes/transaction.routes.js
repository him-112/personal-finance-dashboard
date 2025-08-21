const express = require('express');
const router = express.Router();
const {
  getTransactions,
  addTransaction,
  deleteTransaction,
  getTransactionSummary,
} = require('../controllers/transaction.controller');
const { protect } = require('../middleware/auth.middleware');

// Apply the 'protect' middleware to all routes in this file
router.use(protect);

router.route('/').get(getTransactions).post(addTransaction);
router.route('/summary').get(getTransactionSummary);
router.route('/:id').delete(deleteTransaction);

module.exports = router;