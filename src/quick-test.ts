import dotenv from 'dotenv';
import { SimpleSQLite } from './database/simple-sqlite';
import { logger } from './utils/logger';

dotenv.config();

async function quickTest() {
    console.log('\n🧪 Quick System Test\n');

    // Test 1: Database
    logger.info('1️⃣ Testing SQL.js database...');
    try {
        const db = new SimpleSQLite('./test.db');
        await db.initialize();
        db.run('INSERT INTO analytics (metric_name, metric_value) VALUES (?, ?)', ['test', 999]);
        const result = db.query('SELECT * FROM analytics WHERE metric_name = ?', ['test']);

        if (result.length > 0 && result[0].metric_value === 999) {
            logger.info('   ✅ Database working!\n');
        }
        db.close();
    } catch (error) {
        logger.error('   ❌ Database failed:', error);
    }

    // Test 2: AI SDKs installed?
    logger.info('2️⃣ Checking AI SDKs...');
    try {
        const groq = await import('groq-sdk');
        logger.info('   ✅ Groq SDK installed');
    } catch (error) {
        logger.warn('   ⚠️  Groq SDK not installed');
    }

    try {
        const hf = await import('@huggingface/inference');
        logger.info('   ✅ Hugging Face SDK installed\n');
    } catch (error) {
        logger.warn('   ⚠️  Hugging Face SDK not installed\n');
    }

    // Instructions
    logger.info('📋 Next Steps:');
    logger.info('   1. Get FREE Groq API key: https://console.groq.com/keys');
    logger.info('   2. Add to .env: GROQ_API_KEY=gsk_...');
    logger.info('   3. Run: npm run demo');
    logger.info('   4. Run: npm run dev\n');

    logger.info('💰 Zero-cost AI revenue engine ready!\n');
}

quickTest().catch(console.error);
