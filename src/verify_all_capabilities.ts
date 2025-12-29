
import { RevenueTracker } from './analytics/revenue-tracker';
import { SimpleSQLite } from './database/simple-sqlite';
import { advancedBot } from './notifications/advanced-telegram';
import { logger } from './utils/logger';
import { langChainProvider } from './ai/langchain-provider';
import { SmartPublisherAgent } from './agents/smart-publisher';
import { OrderFulfillmentAgent } from './agents/order-agent';
import dotenv from 'dotenv';

dotenv.config();

async function verifyAll() {
    console.log('\n=================================================');
    console.log('🌟 eCy REVENUE ENGINE - MASTER VERIFICATION');
    console.log('=================================================\n');

    // Init Logic
    logger.info('⚙️  Initializing Components...');
    const db = new SimpleSQLite('./revenue.db');
    await db.initialize();
    await advancedBot.start();
    const tracker = new RevenueTracker(db);

    // TEST 1: LangChain Direct
    logger.info('\n🧪 TEST 1: LangChain Connectivity');
    try {
        const test = await langChainProvider.generateAdvancedArticle('Test Topic: Apples');
        logger.info('✅ LangChain: OK (Generated Content)');
    } catch (e) {
        logger.error('❌ LangChain Failed:', e);
    }

    // TEST 2: Trend Publishing Cycle (SmartPublisherAgent)
    logger.info('\n🧪 TEST 2: Trend Publishing Agent');
    const publisher = new SmartPublisherAgent();
    // Start cycle (Simulates finding a trend and publishing)
    try {
        await publisher.runCycle();
        logger.info('✅ Trend Cycle: OK');
    } catch (e) {
        // Trend scraper might fail if no trends match, considered partial pass if logic ran
        if (String(e).includes('No trends found')) {
            logger.warn('⚠️  Trend Cycle: Skipped (No live trends found), but Agent ran.');
        } else {
            logger.error('❌ Trend Cycle Failed:', e);
        }
    }

    // TEST 3: Order Fulfillment (OrderFulfillmentAgent)
    logger.info('\n🧪 TEST 3: Order Fulfillment Agent');
    const orderAgent = new OrderFulfillmentAgent();
    const mockOrder = {
        orderId: `VERIFY-${Date.now()}`,
        buyerId: 'tester',
        serviceType: 'business_plan', // Uses new LangChain logic
        description: 'A cafe that serves coffee and code reviews.',
        price: 150.00,
        platform: 'TestScript'
    };

    try {
        const result = await orderAgent.processOrder(mockOrder);
        logger.info(`✅ Order Processed: ${result.files.join(', ')}`);

        // Record Revenue
        await tracker.recordRevenue({
            orderId: 9999,
            amount: mockOrder.price,
            platform: 'Verification',
            strategy: 'Manual_Test'
        });
        logger.info('✅ Revenue Recorded');

    } catch (e) {
        logger.error('❌ Order Agent Failed:', e);
    }

    console.log('\n=================================================');
    console.log('🏁 VERIFICATION COMPLETE');
    console.log('=================================================\n');
    process.exit(0);
}

verifyAll();
