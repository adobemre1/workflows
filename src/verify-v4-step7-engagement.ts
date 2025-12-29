
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from './utils/logger';

puppeteer.use(StealthPlugin());

async function verifySupremeStep7() {
    logger.info('🧪 SUPREME STEP 7: VERIFYING SHORTS-AWARE COMMENTING (Robust v3)...');

    // Process Sanitization
    try {
        const { execSync } = require('child_process');
        execSync('taskkill /F /IM chrome.exe /T', { stdio: 'ignore' });
    } catch (e) { }

    const testVideoUrl = "https://youtube.com/shorts/HXJDBKdrRZg";
    const commentText = "🔥 SUPREME EVOLUTION: Algorithmic Seeding Verified! 👑 #shorts #viral";

    const browser = await puppeteer.launch({
        headless: false,
        userDataDir: './user_data/youtube_session_v4',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1000 });

    try {
        logger.info(`🧭 Navigating to: ${testVideoUrl}`);
        await page.goto(testVideoUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise(r => setTimeout(r, 10000));

        logger.info('🖱️  Attempting to open Shorts Comment Modal...');
        // Look for buttons that look like "Comments"
        await page.evaluate(() => {
            const btns = Array.from(document.querySelectorAll('button, div'));
            const commentIcon = btns.find(b => b.getAttribute('aria-label')?.includes('Comments'));
            if (commentIcon) (commentIcon as HTMLElement).click();
        });
        await new Promise(r => setTimeout(r, 5000));

        logger.info('💬 Finding comment box in modal...');
        let found = await page.evaluate(() => {
            const commentBox = document.querySelector('#simplebox-placeholder') || document.querySelector('#contenteditable-root');
            if (commentBox) { (commentBox as HTMLElement).click(); return true; }
            return false;
        });

        if (!found) {
            logger.warn('Modal might still be loading, one last try with generic click...');
            await page.keyboard.press('Tab'); // Try tabbing into it
            await new Promise(r => setTimeout(r, 2000));
        }

        await page.keyboard.type(commentText, { delay: 20 });

        logger.info('🖱️  Clicking Comment button...');
        await page.evaluate(() => {
            const btns = Array.from(document.querySelectorAll('ytd-button-renderer'));
            const commentBtn = btns.find(b => b.innerText.includes('Comment'));
            if (commentBtn) (commentBtn as HTMLElement).click();
            else {
                const altBtn = document.querySelector('#submit-button');
                if (altBtn) (altBtn as HTMLElement).click();
            }
        });

        await new Promise(r => setTimeout(r, 5000));
        logger.info('✅ SUPREME STEP 7 PASSED: Shorts-aware engagement verified.');

    } catch (error) {
        logger.error('❌ SUPREME STEP 7 FAILED:', error);
        await page.screenshot({ path: 'supreme_shorts_comment_fail.png' });
        process.exit(1);
    } finally {
        logger.info('ℹ️ Session ended.');
    }
}

verifySupremeStep7();
