const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FundSummary = sequelize.define('FundSummary', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    defaultValue: 1
  },
  total_balance: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      isDecimal: true,
      min: 0
    }
  },
  last_updated: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'fund_summary',
  timestamps: false,
  underscored: true
});

module.exports = FundSummary;
