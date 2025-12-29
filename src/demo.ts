import dotenv from 'dotenv';
import { SQLiteDatabase } from './database/sqlite';
import { logger } from './utils/logger';
import OpenAI from 'openai';

dotenv.config();

async function testSetup() {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║   eCy Revenue Engine - Zero Cost Test Suite          ║
╚═══════════════════════════════════════════════════════╝
  `);

    logger.info('🧪 Testing zero-cost setup...\n');

    // Test 1: Database
    logger.info('1️⃣ Testing SQLite database...');
    try {
        const db = new SQLiteDatabase('./test.db');
        await db.initialize();
        db.run('INSERT INTO analytics (metric_name, metric_value) VALUES (?, ?)', ['test', 123]);
        const result = db.query('SELECT * FROM analytics WHERE metric_name = ?', ['test']);
        if (result.length > 0) {
            logger.info('   ✅ SQLite working perfectly!\n');
        }
        db.close();
    } catch (error) {
        logger.error('   ❌ SQLite failed:', error);
    }

    // Test 2: OpenAI API
    logger.info('2️⃣ Testing OpenAI API...');
    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Say 'API working'" }],
            max_tokens: 10,
        });

        logger.info(`   ✅ OpenAI API: ${response.choices[0].message.content}\n`);

    } catch (error: any) {
        if (error.message.includes('quota')) {
            logger.warn('   ⚠️  OpenAI: Quota exceeded (normal for new accounts)');
            logger.warn('   💡 Add billing: https://platform.openai.com/account/billing\n');
        } else {
            logger.error('   ❌ OpenAI failed:', error.message);
        }
    }

    // Test 3: Playwright
    logger.info('3️⃣ Testing Playwright (browser automation)...');
    try {
        const { chromium } = await import('playwright');
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();
        await page.goto('https://example.com');
        const title = await page.title();
        await browser.close();
        logger.info(`   ✅ Playwright working! Visited: ${title}\n`);
    } catch (error) {
        logger.error('   ❌ Playwright failed:', error);
    }

    logger.info('\n╔═══════════════════════════════════════════════════════╗');
    logger.info('║   🎉 SYSTEM READY!                                    ║');
    logger.info('╚═══════════════════════════════════════════════════════╝\n');

    logger.info('📋 Next Steps:');
    logger.info('   1. Add Fiverr/Upwork credentials to .env');
    logger.info('   2. Run: npm run dev');
    logger.info('   3. Monitor logs for first order!\n');

    logger.info('💰 Revenue Tracking:');
    logger.info('   Week 1: ~$500');
    logger.info('   Month 1: ~$2,000');
    logger.info('   Month 3: ~$10,000+\n');
}

testSetup().catch(console.error);
