
import { RevenueEngine } from './core/revenue-engine';
import { SimpleSQLite } from './database/simple-sqlite';
import { RevenueTracker } from './analytics/revenue-tracker';
import { logger } from './utils/logger';
import dotenv from 'dotenv';
import moment from 'moment';

dotenv.config();

async function runTest() {
    logger.info('🧪 Starting Permanent Solution Test...');

    // 1. Database Setup
    const db = new SimpleSQLite('./revenue.db');
    await db.initialize();

    // Clean previous test data
    db.run("DELETE FROM orders WHERE description = 'TEST_ORDER'");
    db.run("DELETE FROM revenue WHERE strategy = 'TEST_STRATEGY'");

    // 2. Revenue Tracker
    const tracker = new RevenueTracker(db);

    // 3. Inject Fake Order
    const orderId = 'ORD-' + Date.now();
    logger.info(`📝 Creating test order: ${orderId}`);

    db.run(`INSERT INTO orders (platform, order_id, buyer_id, service_type, description, price, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ['Fiverr', orderId, 'test_user', 'Logo Design', 'TEST_ORDER', 50.0, 'delivered', moment().format('YYYY-MM-DD HH:mm:ss')]);

    // 4. Inject Revenue Record
    // Retrieve ID first (sqlite limitation on returning info from run)
    const orderRow = db.query(`SELECT id FROM orders WHERE order_id = ?`, [orderId])[0];
    const internalId = orderRow.id;

    await tracker.recordRevenue({
        orderId: internalId,
        amount: 50.0,
        platform: 'Fiverr',
        strategy: 'TEST_STRATEGY'
    });

    // 5. Verify Stats Calculation
    const stats = await tracker.getStats();
    logger.info('📊 Retrieved Stats:', stats);

    if (stats.today.revenue >= 50) {
        logger.info('✅ Revenue Calculation Verified: > $50');
    } else {
        logger.error('❌ Revenue Calculation Failed!');
        process.exit(1);
    }

    // 6. Test Telegram Bot Integration (via Revenue Engine)
    logger.info('🤖 Initializing Engine for Telegram Verification...');
    const engine = new RevenueEngine();
    await engine.initialize();

    // Start engine briefly to fire up bot
    await engine.start();

    // Wait for async operations
    await new Promise(resolve => setTimeout(resolve, 5000));

    logger.info('✅ Test Complete. Please check Telegram for "BAŞLATILDI" message and verify stats with /stats command.');

    await engine.stop();
    process.exit(0);
}

runTest().catch(err => {
    logger.error('Test Failed:', err);
    process.exit(1);
});
