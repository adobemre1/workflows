
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';

// Add stealth plugin
puppeteer.use(StealthPlugin());

async function setupAuth() {
    logger.info('🔑 Starting YouTube Authentication Setup...');
    logger.info('⚠️  A browser window will open shortly.');
    logger.info('👉 Please log in to your YouTube/Google account manually in that window.');

    const browser = await puppeteer.launch({
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        userDataDir: './user_data/youtube_session' // Persist session
    });

    const page = await browser.newPage();

    try {
        await page.goto('https://studio.youtube.com/', { waitUntil: 'networkidle2' });

        logger.info('⏳ Waiting 5 minutes for you to login...');

        // Wait for a long time to allow user interaction
        // We check for a known element that appears only when logged in to afford early exit?
        // Studio dashboard ID usually has 'entity-label' or similar. 
        // For simplicity, we just wait or wait for user to close.

        await new Promise(r => setTimeout(r, 300000)); // 5 minutes

    } catch (error) {
        logger.error('❌ Browser closed or error:', error);
    } finally {
        await browser.close();
        logger.info('✅ Session saved. You can now run the automation.');
    }
}

setupAuth();
