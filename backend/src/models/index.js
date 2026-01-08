const User = require('./User');
const Transaction = require('./Transaction');
const FundSummary = require('./FundSummary');

// Define associations
User.hasMany(Transaction, {
  foreignKey: 'created_by',
  as: 'transactions'
});

Transaction.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

module.exports = {
  User,
  Transaction,
  FundSummary
};
