
import { MediumBot } from './bots/medium-bot';
import { logger } from './utils/logger';
import dotenv from 'dotenv';

dotenv.config();

async function verifyLogin() {
    const email = process.env.MEDIUM_EMAIL;
    const password = process.env.MEDIUM_PASSWORD;

    if (!email || !password) {
        logger.error('Missing Medium credentials in .env');
        return;
    }

    logger.info(`🔐 Testing Medium Login for: ${email}`);

    // Headless: false so we can see what's happening if debug needed, but usually true for bots
    // Setting headless: true for speed and background execution
    const bot = new MediumBot(email, password);

    try {
        await bot.initialize();
        logger.info('🎉 LOGIN SUCCESSFUL! The bot is ready to publish.');
        await bot.close();
    } catch (error) {
        logger.error('❌ Login Failed:', error);
        await bot.close();
    }
}

verifyLogin();
