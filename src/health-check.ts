import dotenv from 'dotenv';
import { Pool } from 'pg';
import { logger } from './utils/logger';

dotenv.config();

async function healthCheck() {
    logger.info('🏥 Running system health check...');

    // Check database
    const db = new Pool({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        const result = await db.query('SELECT NOW()');
        logger.info('✅ Database: Connected');
        logger.info(`   Time: ${result.rows[0].now}`);
    } catch (error) {
        logger.error('❌ Database: Failed', error);
        process.exit(1);
    }

    // Check Redis
    try {
        const Redis = require('ioredis');
        const redis = new Redis(process.env.REDIS_URL);
        await redis.ping();
        logger.info('✅ Redis: Connected');
        await redis.quit();
    } catch (error) {
        logger.error('❌ Redis: Failed', error);
        process.exit(1);
    }

    // Check API keys
    if (process.env.OPENAI_API_KEY?.includes('demo')) {
        logger.warn('⚠️  OpenAI: Using DEMO key (replace with real key)');
    } else {
        logger.info('✅ OpenAI: Key configured');
    }

    // Check credentials
    if (process.env.FIVERR_EMAIL?.includes('demo')) {
        logger.warn('⚠️  Fiverr: Using DEMO credentials (replace for production)');
    } else {
        logger.info('✅ Fiverr: Credentials configured');
    }

    await db.end();

    logger.info('🎉 Health check completed!');
    logger.info('\n📋 Next steps:');
    logger.info('1. Replace demo credentials in .env');
    logger.info('2. Run: npm run dev');
    logger.info('3. Monitor logs for first order\n');
}

healthCheck().catch(console.error);
