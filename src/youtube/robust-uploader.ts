
import puppeteer, { Page } from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';
import * as fs from 'fs';

puppeteer.use(StealthPlugin());

export class RobustYouTubeUploader {

    /**
     * Uploads a video to YouTube with Supreme Engagement and SEO.
     */
    async uploadVideo(filePath: string, title: string, description: string, tags?: string[], pinnedComment?: string): Promise<string> {
        logger.info(`🛡️ ROBUST v8.2 SUPREME UPLOAD STARTED: ${title}`);

        if (!fs.existsSync(filePath)) throw new Error(`Video file not found: ${filePath}`);

        const browser = await puppeteer.launch({
            headless: false,
            userDataDir: './user_data/youtube_session_v4',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,1000']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1280, height: 1000 });

        try {
            logger.info('🚀 Supreme Navigation: Direct to /upload');
            await page.goto('https://youtube.com/upload', { waitUntil: 'networkidle2', timeout: 60000 });

            if (page.url().includes('accounts.google.com')) {
                logger.error("🚨 LOGIN REQUIRED. Waiting for manual login...");
                await this.waitForLogin(page);
            }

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
                const boxes = Array.from(document.querySelectorAll('[contenteditable="true"]'));
                const titleBox = boxes.find(b => b.getAttribute('aria-label')?.includes('Title')) || boxes[0];
                if (titleBox) { (titleBox as HTMLElement).innerText = ''; (titleBox as HTMLElement).focus(); }
            });
            await page.keyboard.type(title.substring(0, 99), { delay: 10 });

            // 4. DESCRIPTION
            logger.info('✍️  Writing Algorithmic Description...');
            await this.sleep(1000);
            await page.evaluate(() => {
                const boxes = Array.from(document.querySelectorAll('[contenteditable="true"]'));
                const descBox = boxes.find(b => b.getAttribute('aria-label')?.includes('Description')) || boxes[1];
                if (descBox) { (descBox as HTMLElement).innerText = ''; (descBox as HTMLElement).focus(); }
            });
            await page.keyboard.type(description.substring(0, 4999), { delay: 5 });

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
            for (let i = 0; i < 4; i++) {
                await this.clickText(page, "Next");
                await this.sleep(2000);
            }

            await this.clickText(page, "Public");
            await this.sleep(1000);
            await this.clickText(page, "Publish");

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
                        const commentBtn = Array.from(document.querySelectorAll('ytd-button-renderer')).find(b => b.innerText.includes('Comment'));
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

    async waitForLogin(page: Page) {
        while (page.url().includes('accounts.google.com')) {
            await this.sleep(2000);
        }
        await this.sleep(3000);
    }

    async clickText(page: Page, text: string) {
        return await page.evaluate((t) => {
            const all = Array.from(document.querySelectorAll('*'));
            const el = all.find(e => e.childNodes.length === 1 && e.textContent?.trim() === t);
            if (el) { (el as HTMLElement).click(); return true; }
            return false;
        }, text);
    }

    async sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }
}
