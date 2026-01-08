const { sequelize } = require('../src/config/database');
const { User, FundSummary } = require('../src/models');

const runSeeders = async () => {
  try {
    console.log('🌱 Running database seeders...');

    // Test connection
    await sequelize.authenticate();

    // Create default admin user
    const adminExists = await User.findOne({ where: { username: 'admin' } });

    if (!adminExists) {
      await User.create({
        username: 'admin',
        password: 'admin123',
        role: 'admin'
      });
      console.log('✅ Default admin user created (username: admin, password: admin123)');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create default viewer user
    const viewerExists = await User.findOne({ where: { username: 'viewer' } });

    if (!viewerExists) {
      await User.create({
        username: 'viewer',
        password: 'viewer123',
        role: 'viewer'
      });
      console.log('✅ Default viewer user created (username: viewer, password: viewer123)');
    } else {
      console.log('ℹ️  Viewer user already exists');
    }

    // Initialize fund summary
    const fundSummaryExists = await FundSummary.findByPk(1);

    if (!fundSummaryExists) {
      await FundSummary.create({
        id: 1,
        total_balance: 0,
        last_updated: new Date()
      });
      console.log('✅ Fund summary initialized');
    } else {
      console.log('ℹ️  Fund summary already exists');
    }

    console.log('✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

runSeeders();
