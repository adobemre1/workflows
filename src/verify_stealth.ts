
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from './utils/logger';
import * as path from 'path';

// Add stealth plugin
puppeteer.use(StealthPlugin());

async function verifyStealth() {
    logger.info('🕵️  Starting Stealth Verification...');

    const browser = await puppeteer.launch({
        headless: true, // Run headless to prove stealth works even without UI
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
        const page = await browser.newPage();

        // Target: SannySoft Bot Test
        const testUrl = 'https://bot.sannysoft.com/';
        logger.info(`🌐 Navigating to check: ${testUrl}`);

        await page.goto(testUrl, { waitUntil: 'networkidle0' });

        // Capture screenshot for evidence
        const screenshotPath = path.join(__dirname, '../output/stealth_check.png');
        await page.screenshot({ path: screenshotPath, fullPage: true });
        logger.info(`📸 Proof captured: ${screenshotPath}`);

        // Analyze specific detections
        const webdriver = await page.evaluate(() => navigator.webdriver);
        const chromeProp = await page.evaluate(() => (window as any).chrome);
        const permissions = await page.evaluate(async () => {
            const p = await navigator.permissions.query({ name: 'notifications' });
            return p.state;
        });

        console.log('\n--- STEALTH REPORT ---');
        console.log(`1. Navigator.webdriver (Should be false): ${webdriver}`);
        console.log(`2. Window.chrome (Should be defined): ${!!chromeProp}`);
        console.log(`3. Permissions (Should be prompt/denied): ${permissions}`);
        console.log('----------------------\n');

        if (!webdriver && !!chromeProp) {
            logger.info('✅ STEALTH VERIFIED: Browser appears human.');
        } else {
            logger.error('❌ STEALTH FAILED: Bot detected!');
            process.exit(1);
        }

    } catch (error) {
        logger.error('❌ Verification failed:', error);
        process.exit(1);
    } finally {
        await browser.close();
    }
}

verifyStealth();
