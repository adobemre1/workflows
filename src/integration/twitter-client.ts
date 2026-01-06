
import { BrowserManager } from './browser-manager';
import { logger } from '../utils/logger';
import { logService } from '../monitoring/log-service';
import path from 'path';

export class TwitterClient {
    private browserManager: BrowserManager;

    constructor() {
        this.browserManager = new BrowserManager('twitter');
    }

    async post(text: string, mediaPaths?: string[]) {
        const browser = await this.browserManager.getBrowser();
        const page = await browser.newPage();
        await page.setViewport({ width: 1280, height: 720 });

        try {
            logService.push("🐦 Accessing Twitter (X)...", "info");
            await page.goto('https://twitter.com/compose/tweet', { waitUntil: 'networkidle2' });

            // Check if logged in
            const loginRequired = await page.evaluate(() => {
                return !!document.querySelector('a[href="/login"]');
            });

            if (loginRequired || page.url().includes('login')) {
                logService.push("⚠️ Twitter Login Required. Please use the Console Login flow.", "warn");
                throw new Error("LOGIN_REQUIRED");
            }

            logService.push("🐦 Logged in. Composing tweet...", "info");

            // 1. Types of posting: Just text or Text + Media
            const editorSelector = 'div[aria-label="Post text"]';
            await page.waitForSelector(editorSelector, { timeout: 10000 });
            await page.click(editorSelector);
            await page.type(editorSelector, text);

            // 2. Upload Media if present
            if (mediaPaths && mediaPaths.length > 0) {
                const fileInputSelector = 'input[data-testid="fileInput"]';
                const [fileChooser] = await Promise.all([
                    page.waitForFileChooser(),
                    page.waitForSelector(fileInputSelector).then(el => el?.click())
                ]);
                const absolutePath = path.resolve(mediaPaths[0]);
                await fileChooser.accept([absolutePath]);
                logService.push(`🐦 Media attached: ${path.basename(absolutePath)}`, "info");
                await page.waitForTimeout(2000); // Wait for upload to complete
            }

            // 3. Click Post Button
            const postButtonSelector = 'button[data-testid="tweetButtonInline"]';
            await page.waitForSelector(postButtonSelector);
            await page.click(postButtonSelector);

            logService.push("✅ Twitter (X) Post Shared Successfully!", "info");

        } catch (error: any) {
            logger.error(`❌ Twitter Post Failed: ${error.message}`);
            throw error;
        } finally {
            await browser.close();
        }
    }
}
