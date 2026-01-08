const { FundSummary, Transaction } = require('../models');

// @desc    Get fund balance
// @route   GET /api/fund/balance
// @access  Private (Admin/Viewer)
const getFundBalance = async (req, res, next) => {
  try {
    let fundSummary = await FundSummary.findByPk(1);

    if (!fundSummary) {
      fundSummary = await FundSummary.create({
        id: 1,
        total_balance: 0
      });
    }

    res.json({
      success: true,
      data: {
        balance: parseFloat(fundSummary.total_balance),
        last_updated: fundSummary.last_updated
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get fund statistics
// @route   GET /api/fund/stats
// @access  Private (Admin/Viewer)
const getFundStats = async (req, res, next) => {
  try {
    const fundSummary = await FundSummary.findByPk(1);

    // Get transaction statistics
    const totalTransactions = await Transaction.count();
    const totalAdded = await Transaction.sum('amount', {
      where: { transaction_type: ['add', 'topup'] }
    }) || 0;
    const totalDebited = await Transaction.sum('amount', {
      where: { transaction_type: 'debit' }
    }) || 0;

    res.json({
      success: true,
      data: {
        current_balance: fundSummary ? parseFloat(fundSummary.total_balance) : 0,
        total_transactions: totalTransactions,
        total_added: parseFloat(totalAdded),
        total_debited: parseFloat(totalDebited),
        last_updated: fundSummary ? fundSummary.last_updated : null
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFundBalance,
  getFundStats
};
