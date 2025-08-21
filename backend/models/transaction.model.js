const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true },
  type: {
    type: String,
    required: true,
    enum: ['income', 'expense'], // Only allows these two values
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  date: { type: Date, required: true },
}, { timestamps: true });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;