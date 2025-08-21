const Transaction = require('../models/transaction.model');
const mongoose = require('mongoose');

// @desc    Get all transactions for a user
// @route   GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new transaction
// @route   POST /api/transactions
const addTransaction = async (req, res) => {
  try {
    const { description, amount, type, category, date } = req.body;
    const transaction = new Transaction({
      user: req.user.id,
      description,
      amount,
      type,
      category,
      date,
    });
    const createdTransaction = await transaction.save();
    res.status(201).json(createdTransaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Ensure the user owns the transaction
        if (transaction.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await transaction.deleteOne();
        res.status(200).json({ message: 'Transaction removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get transaction summary (Aggregation)
// @route   GET /api/transactions/summary
const getTransactionSummary = async (req, res) => {
    try {
        // This pipeline calculates total income, total expenses, and the balance.
        const summary = await Transaction.aggregate([
            // Stage 1: Match transactions for the logged-in user
            { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },

            // Stage 2: Group by type to sum income and expenses
            {
                $group: {
                    _id: '$type',
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        // This pipeline calculates total spending per category
        const categorySummary = await Transaction.aggregate([
            // Stage 1: Match only expense transactions for the user
            { $match: { user: new mongoose.Types.ObjectId(req.user.id), type: 'expense' } },
            
            // Stage 2: Group by category and sum the amounts
            {
                $group: {
                    _id: '$category',
                    totalAmount: { $sum: '$amount' }
                }
            },
            
            // Stage 3: Sort by the total amount in descending order
            { $sort: { totalAmount: -1 } }
        ]);
        
        // Format the summary response
        let income = 0;
        let expense = 0;
        summary.forEach(item => {
            if (item._id === 'income') {
                income = item.totalAmount;
            } else {
                expense = item.totalAmount;
            }
        });
        const balance = income - expense;

        res.status(200).json({
            totalIncome: income,
            totalExpense: expense,
            balance,
            categorySummary
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
  getTransactions,
  addTransaction,
  deleteTransaction,
  getTransactionSummary,
};