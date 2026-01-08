const { Transaction, User, FundSummary } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private (Admin/Viewer)
const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type, startDate, endDate, search } = req.query;
    const offset = (page - 1) * limit;

    // Build where clause
    const where = {};

    if (type) {
      where.transaction_type = type;
    }

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) where.created_at[Op.gte] = new Date(startDate);
      if (endDate) where.created_at[Op.lte] = new Date(endDate);
    }

    if (search) {
      where.description = {
        [Op.iLike]: `%${search}%`
      };
    }

    const { count, rows } = await Transaction.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'role']
      }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        transactions: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private (Admin/Viewer)
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'role']
      }]
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: { transaction }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private (Admin only)
const createTransaction = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { transaction_type, amount, description } = req.body;

    // Get or create fund summary
    let fundSummary = await FundSummary.findByPk(1, { transaction: t });
    if (!fundSummary) {
      fundSummary = await FundSummary.create({
        id: 1,
        total_balance: 0
      }, { transaction: t });
    }

    let newBalance = parseFloat(fundSummary.total_balance);
    const transactionAmount = parseFloat(amount);

    // Calculate new balance based on transaction type
    if (transaction_type === 'add' || transaction_type === 'topup') {
      newBalance += transactionAmount;
    } else if (transaction_type === 'debit') {
      if (newBalance < transactionAmount) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Insufficient funds'
        });
      }
      newBalance -= transactionAmount;
    }

    // Create transaction
    const transaction = await Transaction.create({
      transaction_type,
      amount: transactionAmount,
      description,
      current_balance: newBalance,
      created_by: req.user.id
    }, { transaction: t });

    // Update fund summary
    fundSummary.total_balance = newBalance;
    fundSummary.last_updated = new Date();
    await fundSummary.save({ transaction: t });

    await t.commit();

    // Fetch the created transaction with creator info
    const createdTransaction = await Transaction.findByPk(transaction.id, {
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'role']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: { transaction: createdTransaction }
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private (Admin only)
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const { description } = req.body;

    // Only allow updating description
    if (description !== undefined) {
      transaction.description = description;
      await transaction.save();
    }

    const updatedTransaction = await Transaction.findByPk(transaction.id, {
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'role']
      }]
    });

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: { transaction: updatedTransaction }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private (Admin only)
const deleteTransaction = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const transaction = await Transaction.findByPk(req.params.id, { transaction: t });

    if (!transaction) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Recalculate fund balance
    const fundSummary = await FundSummary.findByPk(1, { transaction: t });
    if (fundSummary) {
      let newBalance = parseFloat(fundSummary.total_balance);
      const transactionAmount = parseFloat(transaction.amount);

      // Reverse the transaction
      if (transaction.transaction_type === 'add' || transaction.transaction_type === 'topup') {
        newBalance -= transactionAmount;
      } else if (transaction.transaction_type === 'debit') {
        newBalance += transactionAmount;
      }

      if (newBalance < 0) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Cannot delete transaction. It would result in negative balance.'
        });
      }

      fundSummary.total_balance = newBalance;
      fundSummary.last_updated = new Date();
      await fundSummary.save({ transaction: t });
    }

    await transaction.destroy({ transaction: t });
    await t.commit();

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

module.exports = {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
