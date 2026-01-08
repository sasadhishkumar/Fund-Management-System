const { sequelize } = require('../src/config/database');
const { User, Transaction, FundSummary } = require('../src/models');

const runMigration = async () => {
  try {
    console.log('🔄 Running database migrations...');

    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Sync all models
    await sequelize.sync({ force: false, alter: true });
    console.log('✅ Database schema synchronized');

    console.log('✅ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

runMigration();
