
import { BrowserManager } from './browser-manager';
import { logger } from '../utils/logger';
import { logService } from '../monitoring/log-service';
import path from 'path';

export class InstagramClient {
    private browserManager: BrowserManager;

    constructor() {
        this.browserManager = new BrowserManager('instagram');
    }

    async post(text: string, mediaPaths?: string[]) {
        if (!mediaPaths || mediaPaths.length === 0) {
            logger.warn("📸 Instagram requires media to post.");
            return;
        }

        const browser = await this.browserManager.getBrowser();
        const page = await browser.newPage();

        // Use Mobile User Agent for the 'Upload' button to appear
        await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Mobile/15E148 Safari/604.1');
        await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });

        try {
            logService.push("📸 Accessing Instagram...", "info");
            await page.goto('https://www.instagram.com/', { waitUntil: 'networkidle2' });

            // Check if logged in
            const loginRequired = await page.evaluate(() => {
                return !!document.querySelector('input[name="username"]');
            });

            if (loginRequired) {
                logService.push("⚠️ Instagram Login Required. Please use the Console Login flow.", "warn");
                // In a production-ready env, we wait or notify. 
                // For MVP, we throw and let the console handle the login UI.
                throw new Error("LOGIN_REQUIRED");
            }

            logService.push("📸 Logged in. Initiating post flow...", "info");

            // 1. Click New Post
            await page.waitForSelector('svg[aria-label="New Post"]', { timeout: 10000 });
            await page.click('svg[aria-label="New Post"]');

            // 2. Upload Media
            const [fileChooser] = await Promise.all([
                page.waitForFileChooser(),
                page.click('button:nth-child(1)') // This varies, but usually first baby button
            ]);

            const absolutePath = path.resolve(mediaPaths[0]);
            await fileChooser.accept([absolutePath]);
            logService.push(`📸 Media uploaded: ${path.basename(absolutePath)}`, "info");

            // 3. Process & Next
            await page.waitForSelector('button ::-p-text(Next)', { timeout: 10000 });
            await page.click('button ::-p-text(Next)');
            await page.waitForTimeout(1000);
            await page.click('button ::-p-text(Next)');

            // 4. Caption
            await page.waitForSelector('textarea[aria-label="Write a caption..."]');
            await page.type('textarea[aria-label="Write a caption..."]', text);

            // 5. Share
            await page.click('button ::-p-text(Share)');
            logService.push("✅ Instagram Post Shared Successfully!", "info");

        } catch (error: any) {
            logger.error(`❌ Instagram Post Failed: ${error.message}`);
            throw error;
        } finally {
            await browser.close();
        }
    }
}
