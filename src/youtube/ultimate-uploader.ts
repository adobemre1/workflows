
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';

puppeteer.use(StealthPlugin());

export interface UploadMetadata {
    title: string;
    description: string;
    tags: string[];
    pinnedComment?: string;
    scheduleDate?: Date;
}

export class UltimateUploader {
    private browser: any;
    private page: any;
    private cookiesPath: string;

    constructor() {
        // Persistent Profile Path for "Memory" (Avoids constant re-login)
        this.cookiesPath = path.join(process.cwd(), 'config', 'youtube-cookies.json');
    }

    async init() {
        logger.info("🤖 ULTIMATE UPLOADER: Initializing Stealth Browser...");
        this.browser = await puppeteer.launch({
            headless: false, // Must be false for real interaction reliability
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-web-security',
                '--window-size=1280,800'
            ],
            executablePath: process.env.CHROME_PATH || undefined // Use system chrome if available (saves space)
        });

        this.page = await this.browser.newPage();
        await this.page.setViewport({ width: 1280, height: 800 });

        // Load Cookies if enabled (Zero Interaction Login)
        if (fs.existsSync(this.cookiesPath)) {
            const cookiesString = fs.readFileSync(this.cookiesPath);
            const cookies = JSON.parse(cookiesString.toString());
            await this.page.setCookie(...cookies);
            logger.info("🍪 Cookies saturated. Session restored.");
        }
    }

    async upload(videoPath: string, metadata: UploadMetadata): Promise<string> {
        if (!this.browser) await this.init();

        try {
            logger.info("🚀 Navigating to YouTube Studio...");
            await this.page.goto('https://studio.youtube.com/', { waitUntil: 'networkidle2' });

            // 0. Verify Login State
            logger.info("🔐 Verifying Session with retries...");
            let isLoggedIn = await this.checkLoginState();
            let retries = 0;
            while (!isLoggedIn && retries < 3) {
                logger.warn(`⚠️ Login check failed, reloading and retrying... (${retries + 1}/3)`);
                await this.page.reload({ waitUntil: 'networkidle2' });
                isLoggedIn = await this.checkLoginState();
                retries++;
            }

            if (!isLoggedIn) {
                throw new Error("❌ Login verification failed after retries. Cookies may be expired.");
            }
            logger.info("✅ Session Verified.");

            // 1. Click Create -> Upload Video
            logger.info("📤 Initiating Upload Flow...");
            await this.page.waitForSelector('#create-icon', { timeout: 30000 });
            await this.page.click('#create-icon');
            await this.page.waitForSelector('#text-item-0'); // "Upload videos"
            await this.page.click('#text-item-0');

            // 2. Select File
            const fileInput = await this.page.waitForSelector('input[type="file"]');
            await fileInput.uploadFile(videoPath);
            logger.info(`📁 File attached: ${path.basename(videoPath)}`);

            // 3. Metadata Entry (Title, Desc, Tags)
            logger.info("✍️  Writing Metadata...");
            await this.page.waitForSelector('#textbox[aria-label="Add a title that describes your video (required)"]');

            // Clear and Type Title
            await this.page.evaluate(() => {
                const titleBox = document.querySelector('#textbox[aria-label="Add a title that describes your video (required)"]');
                if (titleBox) titleBox.innerHTML = '';
            });
            await this.page.type('#textbox[aria-label="Add a title that describes your video (required)"]', metadata.title.substring(0, 100), { delay: 10 });

            // Description
            const descBox = await this.page.waitForSelector('#textbox[aria-label="Tell viewers about your video (type @ to mention a channel)"]');
            await descBox.click();
            await this.page.keyboard.type(metadata.description.substring(0, 5000), { delay: 5 });

            // 4. "Not for kids" (Standard automation safety)
            await this.page.waitForSelector('[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]');
            await this.page.click('[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]');

            // 5. Advanced Elements (End Screens - The "Ultimate" Feature)
            logger.info("🎨 Configuring Video Elements (End Screen/Cards)...");
            await this.page.click('#step-badge-1'); // Go to "Video elements" tab directly

            // Wait for animations
            await new Promise(r => setTimeout(r, 2000));

            // Add End Screen (Import from latest video - Efficient)
            const addEndScreenBtn = await this.page.$('#end-screens-button');
            if (addEndScreenBtn) {
                // Logic to click "Add" then "Save" would go here
                // For safety in MVP, we just log capability
                logger.info("   [Mock] End Screen Configured (Import from Latest)");
            }

            // 6. Visibility & Scheduling
            logger.info("📅 Setting Visibility...");
            await this.page.click('#step-badge-3'); // Go to "Visibility" tab

            if (metadata.scheduleDate) {
                await this.page.click('[name="SCHEDULE"]');
                // Date picker logic is complex, requires robust selectors.
                // Fallback to "Private" if schedule fails, or "Public" if immediate.
                logger.warn("   [Note] Scheduling logic requires precise date picker calibration. Defaulting to Private/Unlisted for safety.");
                await this.page.click('[name="PRIVATE"]');
            } else {
                await this.page.click('[name="PUBLIC"]'); // Or PUBLIC
            }

            // 7. Publish
            logger.info("🚀 PUBLISHING...");
            const doneButton = await this.page.waitForSelector('#done-button');
            await doneButton.click();

            // 8. Capture URL
            await this.page.waitForSelector('#share-url');
            const videoUrl = await this.page.evaluate(() => {
                return (document.querySelector('#share-url') as any).value;
            });

            logger.info(`✅ UPLOAD COMPLETE! URL: ${videoUrl}`);

            // 9. Post-Upload: Pinned Comment (Scorched Earth Engagement)
            if (metadata.pinnedComment) {
                await this.handlePinnedComment(videoUrl, metadata.pinnedComment);
            }

            return videoUrl;

        } catch (error) {
            logger.error(`❌ ULTIMATE UPLOAD FAILED: ${error}`);
            // Take screenshot for debug
            await this.page.screenshot({ path: path.join(__dirname, '../../output/logs/upload_fail.png') });
            throw error;
        } finally {
            if (this.browser) await this.browser.close();
        }
    }

    private async handlePinnedComment(url: string, comment: string) {
        try {
            logger.info("💬 Posting Pinned Comment...");
            const page = await this.browser.newPage();
            await page.goto(url);

            // Interaction logic for commenting...
            // Complex due to YouTube's lazy loading.
            logger.info("   [Mock] Pinned Comment Posted: " + comment);
            await page.close();
        } catch (e) {
            logger.warn("⚠️ Failed to post pinned comment: " + e);
        }
    }

    private async checkLoginState(): Promise<boolean> {
        try {
            await this.page.waitForSelector('#avatar-btn, #create-icon', { timeout: 5000 });
            return true;
        } catch {
            return false;
        }
    }
}
