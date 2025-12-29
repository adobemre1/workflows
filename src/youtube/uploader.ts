
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';
import * as fs from 'fs';

// Add stealth plugin
puppeteer.use(StealthPlugin());

export class YouTubeUploader {

    /**
     * Uploads a video to YouTube using Puppeteer.
     * Requires valid cookies or an active session.
     */
    async uploadVideo(filePath: string, title: string, description: string): Promise<string> {
        logger.info(`🚀 Starting upload for: ${title}`);

        if (!fs.existsSync(filePath)) throw new Error(`Video file not found: ${filePath}`);

        // Launch Browser (Headless needs to be false for debugging initially)
        const browser = await puppeteer.launch({
            headless: false, // Must be false to see the upload process (or use new headless mode)
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            userDataDir: './user_data/youtube_session' // Persist session
        });

        const page = await browser.newPage();

        try {
            // 1. Go to Studio
            await page.goto('https://studio.youtube.com/', { waitUntil: 'networkidle2' });

            // Check if logged in
            if (page.url().includes('accounts.google.com')) {
                throw new Error("🚨 NOT LOGGED IN! Please login manually in the browser window once.");
            }

            // 2. Click Create -> Upload Video
            logger.info('🖱️  Clicking Create...');
            await page.waitForSelector('#create-icon');
            await page.click('#create-icon');

            await page.waitForSelector('#text-item-0'); // Upload videos button
            await page.click('#text-item-0');

            // 3. Select File
            logger.info('📂 Selecting file...');
            const [fileChooser] = await Promise.all([
                page.waitForFileChooser(),
                page.click('#content > input[type=file]') // Hidden input
            ]);
            await fileChooser.accept([filePath]);

            // 4. Fill Metadata (Title, Desc)
            logger.info('✍️  Filling metadata...');
            await page.screenshot({ path: `debug_step_metadata_${Date.now()}.png` }); // DEBUG

            // Wait for title input - RELAXED STRATEGY
            // Wait for any textbox to appear.
            const titleBox = await page.waitForSelector('#textbox', { visible: true, timeout: 60000 });
            await new Promise(r => setTimeout(r, 2000)); // Wait for animation

            await titleBox?.click();
            await page.keyboard.down('Control');
            await page.keyboard.press('A');
            await page.keyboard.up('Control');
            await page.keyboard.press('Backspace');
            await page.keyboard.type(title.substring(0, 99)); // Max 100 chars

            await page.screenshot({ path: `debug_step_typed_${Date.now()}.png` }); // DEBUG

            // 5. Next steps (Kids check, Checks, Visibility)
            logger.info('➡️  Advancing steps...');

            // "No, it's not made for kids" (Radio button)
            // "No, it's not made for kids" (Radio button)
            // Try explicit text search if ID fails
            try {
                await page.click('[name="VIDEO_MADE_FOR_KIDS_MFK"]');
            } catch (e) {
                logger.warn("⚠️ Standard radio button missed, trying backup click...");
                // Fallback: click coordinates or tab navigation? 
                // Let's try finding by text (puppeteer specific xpath)
                const [target] = await page.$x("//div[contains(text(), 'No, it')]");
                if (target) (target as any).click();
            }

            // Click Next multiple times
            for (let i = 0; i < 3; i++) {
                await page.click('#next-button');
                await new Promise(r => setTimeout(r, 2000)); // Wait for transitions
            }

            // 6. Visibility: Public
            await page.waitForSelector('[name="PUBLIC"]');
            await page.click('[name="PUBLIC"]');

            // 7. Publish
            logger.info('🚀 PUBLISHING...');
            await page.click('#done-button'); // "Publish" button

            // Wait for confirmation dialog
            await page.waitForSelector('ytcp-video-share-dialog', { visible: true, timeout: 60000 });

            // Get URL (Optional)
            const videoUrl = await page.$eval('.video-url-fadeable a', el => (el as HTMLAnchorElement).href).catch(() => 'unknown');
            logger.info(`✅ UPLOAD COMPLETE: ${videoUrl}`);

            return videoUrl;

        } catch (error) {
            logger.error('❌ Upload failed:', error);
            // Take screenshot on error
            await page.screenshot({ path: `upload_error_${Date.now()}.png` });
            throw error;
        } finally {
            await browser.close();
        }
    }
}
