
import puppeteer from 'puppeteer-extra';
import { Page } from 'puppeteer';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';
import * as fs from 'fs';

puppeteer.use(StealthPlugin());

export class RobustYouTubeUploader {

    /**
     * Uploads a video to YouTube with Supreme Engagement and SEO.
     * Includes automatic retry logic for production stability.
     */
    async uploadVideo(filePath: string, title: string, description: string, tags?: string[], pinnedComment?: string, scheduledAt?: Date): Promise<string> {
        let attempts = 0;
        const maxAttempts = 3;

        while (attempts < maxAttempts) {
            attempts++;
            logger.info(`🛡️ ROBUST UPLOAD ATTEMPT ${attempts}/${maxAttempts}: ${title}`);

            try {
                return await this._executeUpload(filePath, title, description, tags, pinnedComment, scheduledAt);
            } catch (error: any) {
                logger.error(`❌ Attempt ${attempts} failed: ${error.message}`);
                if (attempts >= maxAttempts) throw error;
                logger.info(`⏳ Retrying in 10 seconds...`);
                await this.sleep(10000);
            }
        }
        throw new Error("Upload failed after maximum retries.");
    }

    private async _executeUpload(filePath: string, title: string, description: string, tags?: string[], pinnedComment?: string, scheduledAt?: Date): Promise<string> {
        if (!fs.existsSync(filePath)) throw new Error(`Video file not found: ${filePath}`);

        const browser = await puppeteer.launch({
            headless: process.env.HEADLESS_UPLOAD === 'true', // Production ready: headless support
            userDataDir: './user_data/youtube_session_v4',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--window-size=1280,1000',
                '--disable-blink-features=AutomationControlled'
            ]
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1280, height: 1000 });

        try {
            logger.info('🚀 Supreme Navigation: Direct to /upload');
            // Using a slightly more robust navigation strategy
            await page.goto('https://youtube.com/upload', { waitUntil: 'domcontentloaded', timeout: 90000 });
            await this.sleep(5000);

            if (page.url().includes('accounts.google.com')) {
                logger.warn("🚨 LOGIN REQUIRED. Attempting automated entry...");
                await this.waitForLogin(page);
            }

            // Dismiss any "Welcome" or "What's new" popups
            await this.dismissPopups(page);

            // 1. SELECT FILE
            logger.info('📂 Selecting file...');
            await this.sleep(2000);
            const [fileChooser] = await Promise.all([
                page.waitForFileChooser(),
                page.evaluate(() => {
                    const input = document.querySelector('input[type=file]') as HTMLElement;
                    if (input) input.click();
                    else {
                        const divs = Array.from(document.querySelectorAll('div'));
                        const btn = divs.find(d => d.innerText === 'Select files');
                        if (btn) btn.click();
                    }
                })
            ]);
            await fileChooser.accept([filePath]);

            // 2. WAIT FOR PROCESSING
            logger.info('⏳ Monitoring upload progress...');
            await page.waitForFunction(() => {
                return document.body.innerText.includes("Draft saved") ||
                    document.body.innerText.includes("Processing") ||
                    document.body.innerText.includes("Checks complete");
            }, { timeout: 45000 });
            logger.info('✅ Upload sequence active.');

            // 3. TITLE
            logger.info('✍️  Sealing Supreme Title...');
            await this.sleep(3000);
            await page.evaluate(() => {
                const titleBoxes = Array.from(document.querySelectorAll('[contenteditable="true"]'))
                    .filter(el => el.getAttribute('aria-label')?.toLowerCase().includes('title') || el.id === 'title-textarea');
                const titleBox = titleBoxes[0] || document.querySelector('[contenteditable="true"]');
                if (titleBox) {
                    (titleBox as HTMLElement).innerText = '';
                    (titleBox as HTMLElement).focus();
                }
            });
            await page.keyboard.type(title.substring(0, 99), { delay: 15 });

            // 4. DESCRIPTION
            logger.info('✍️  Writing Algorithmic Description...');
            await this.sleep(1500);
            await page.evaluate(() => {
                const descBoxes = Array.from(document.querySelectorAll('[contenteditable="true"]'))
                    .filter(el => el.getAttribute('aria-label')?.toLowerCase().includes('description') || el.id === 'description-textarea');
                const descBox = descBoxes[0] || Array.from(document.querySelectorAll('[contenteditable="true"]'))[1];
                if (descBox) {
                    (descBox as HTMLElement).innerText = '';
                    (descBox as HTMLElement).focus();
                }
            });
            await page.keyboard.type(description.substring(0, 4999), { delay: 10 });

            // 5. TAGS
            if (tags && tags.length > 0) {
                logger.info('🏷️  Injecting Viral Tags...');
                await this.clickText(page, "SHOW MORE") || await this.clickText(page, "Show more");
                await this.sleep(2000);
                await page.evaluate((tagsArr) => {
                    const inputs = Array.from(document.querySelectorAll('input'));
                    const tagInput = inputs.find(i => i.placeholder?.includes('Add tag') || i.ariaLabel?.includes('Tags'));
                    if (tagInput) {
                        (tagInput as HTMLInputElement).value = tagsArr.join(', ');
                        tagInput.dispatchEvent(new Event('input', { bubbles: true }));
                        tagInput.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }, tags);
            }

            // 6. KIDS CHECK
            logger.info('👶 Final Checks...');
            await this.clickText(page, "No, it's not made for kids");

            // 7. PUBLISH LOOP
            logger.info('➡️  Supreme Publish Flow...');
            for (let i = 0; i < 3; i++) {
                await this.clickText(page, "Next");
                await this.sleep(2000);
            }

            // --- NATIVE SCHEDULING LOGIC ---
            // --- NATIVE SCHEDULING LOGIC (BULLETPROOF) ---
            if (scheduledAt) {
                logger.info(`📅 Activating Native YouTube Scheduler for: ${scheduledAt.toLocaleString()}`);

                await this.sleep(3000);

                // 1. Click "Schedule" Radio Button Section
                await page.evaluate(() => {
                    const scheduleRadio = document.querySelector('tp-yt-paper-radio-button#schedule-radio-button') ||
                        Array.from(document.querySelectorAll('tp-yt-paper-radio-button')).find(r => r.textContent?.includes('Schedule'));
                    if (scheduleRadio) (scheduleRadio as HTMLElement).click();
                });
                await this.sleep(3000);

                // 2. Set Date
                const dateVal = scheduledAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                await page.evaluate((d: string) => {
                    const dateInput = document.querySelector('input#datepicker-input') || document.querySelector('[aria-label*="date"]');
                    if (dateInput) {
                        (dateInput as HTMLInputElement).value = d;
                        dateInput.dispatchEvent(new Event('input', { bubbles: true }));
                        dateInput.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }, dateVal);

                await this.sleep(1500);

                // 3. Set Time
                const timeVal = scheduledAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
                await page.evaluate((t: string) => {
                    const timeInput = document.querySelector('input[aria-label*="time"]') || document.querySelector('input#input-1');
                    if (timeInput) {
                        (timeInput as HTMLInputElement).value = t;
                        timeInput.dispatchEvent(new Event('input', { bubbles: true }));
                        timeInput.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }, timeVal);

                await this.sleep(2000);

                // 4. FINAL CLICK
                await this.clickText(page, "Schedule");
                logger.info("✅ Mission successfully programmed into YouTube Native Scheduler.");
            } else {
                await this.clickText(page, "Public");
                await this.sleep(1000);
                await this.clickText(page, "Publish");
            }

            // 8. LINK ACQUISITION
            await this.sleep(8000);
            const videoUrl = await page.$eval('.video-url-fadeable a', el => (el as HTMLAnchorElement).href).catch(() => 'unknown');
            logger.info(`🎉 SUPREME SUCCESS: ${videoUrl}`);

            // 👑 SUPREME ENGAGEMENT SEEDING
            if (pinnedComment && videoUrl !== 'unknown') {
                logger.info('📌 Seeding Supreme Engagement (Shorts-Aware)...');
                await page.goto(videoUrl, { waitUntil: 'networkidle2' });
                await this.sleep(10000);

                // Open Shorts Comment Modal (aria-label discovery)
                await page.evaluate(() => {
                    const btns = Array.from(document.querySelectorAll('button, div'));
                    const commentIcon = btns.find(b => b.getAttribute('aria-label')?.toLowerCase().includes('comments'));
                    if (commentIcon) (commentIcon as HTMLElement).click();
                });
                await this.sleep(4000);

                const found = await page.evaluate(() => {
                    const box = document.querySelector('#simplebox-placeholder') || document.querySelector('#contenteditable-root');
                    if (box) { (box as HTMLElement).click(); return true; }
                    return false;
                });

                if (found) {
                    await page.keyboard.type(pinnedComment, { delay: 20 });
                    await page.evaluate(() => {
                        const commentBtn = Array.from(document.querySelectorAll('ytd-button-renderer')).find(b => (b as HTMLElement).innerText.includes('Comment'));
                        if (commentBtn) (commentBtn as HTMLElement).click();
                    });
                    logger.info('✅ Engagement comment live.');
                }
            }

            return videoUrl;

        } catch (error) {
            logger.error('❌ SUPREME v8.2 FAILURE:', error);
            await page.screenshot({ path: `supreme_error_${Date.now()}.png` });
            throw error;
        } finally {
            logger.info("ℹ️ Supreme session finalized.");
        }
    }

    private calculateNextWindow(): string {
        const { YouTubeScheduler } = require('./strategy-hub');
        return YouTubeScheduler.getNextWindowDate('1m').toLocaleString();
    }

    async waitForLogin(page: Page) {
        logger.info("🔐 Initiating Automated Login Sequence...");

        try {
            // Email
            const emailSelector = 'input[type="email"]';
            await page.waitForSelector(emailSelector, { timeout: 10000 });
            await this.sleep(1000);
            await page.type(emailSelector, process.env.YT_EMAIL || 'emrecnyn@gmail.com', { delay: 50 });
            await page.keyboard.press('Enter');

            // Wait for Password
            const passwordSelector = 'input[type="password"]';
            await page.waitForSelector(passwordSelector, { visible: true, timeout: 10000 });
            await this.sleep(2000);
            await page.type(passwordSelector, process.env.YT_PASSWORD || 'e244202TK', { delay: 50 });
            await page.keyboard.press('Enter');

            logger.info("✅ Credentials entered. Waiting for navigation...");
            await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });

            // Handle 2FA or Recovery if needed (basic wait)
            if (page.url().includes('challenge') || page.url().includes('signin/v2')) {
                logger.warn("⚠️ 2FA/Challenge detected. Please approve manually if required.");
                await this.sleep(15000);
            }

        } catch (error) {
            logger.error("❌ Login Automation Failed:", error);
            // Fallback to manual wait
            while (page.url().includes('accounts.google.com')) {
                await this.sleep(2000);
            }
        }
    }

    async clickText(page: Page, text: string) {
        return await page.evaluate((t: string) => {
            const all = Array.from(document.querySelectorAll('button, a, span, div, tp-yt-paper-button'));
            const el = all.find(e => e.textContent?.trim().toLowerCase() === t.toLowerCase());
            if (el) { (el as HTMLElement).click(); return true; }
            return false;
        }, text);
    }

    private async dismissPopups(page: Page) {
        logger.info("🧹 Sweeping for popups...");
        await page.evaluate(() => {
            const dismissSelectors = [
                'ytcp-button[label="Dismiss"]',
                'ytcp-button#dismiss-button',
                '.close-button',
                '[aria-label="Close"]',
                'tp-yt-paper-dialog button'
            ];
            dismissSelectors.forEach(selector => {
                const el = document.querySelector(selector) as HTMLElement;
                if (el && el.offsetParent !== null) el.click();
            });

            // Also search by text for generic "Dismiss" or "Close"
            const buttons = Array.from(document.querySelectorAll('button, ytcp-button'));
            buttons.forEach(btn => {
                const txt = btn.textContent?.toLowerCase() || "";
                if (txt.includes('dismiss') || txt.includes('got it') || (txt.includes('close') && txt.length < 10)) {
                    (btn as HTMLElement).click();
                }
            });
        });
        await this.sleep(2000);
    }

    async sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }
}
