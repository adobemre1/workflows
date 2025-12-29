import { chromium, Browser, Page } from 'playwright';
import { logger } from '../utils/logger';
import * as path from 'path';

export interface YouTubeVideo {
    title: string;
    description: string;
    videoPath: string;
    thumbnailPath?: string;
    tags: string[];
    isShort: boolean;
}

export class YouTubeBot {
    private browser: Browser | null = null;
    private page: Page | null = null;
    private isLoggedIn = false;

    constructor(
        private email: string,
        private password: string
    ) { }

    async initialize(): Promise<void> {
        logger.info('Initializing YouTube bot...');

        this.browser = await chromium.launch({
            headless: false, // YouTube requires human verification sometimes
            args: ['--disable-blink-features=AutomationControlled']
        });

        this.page = await this.browser.newPage();
        await this.login();
    }

    private async login(): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info('Logging into YouTube...');

        try {
            await this.page.goto('https://accounts.google.com');
            await this.delay();

            // Enter email
            await this.page.fill('input[type="email"]', this.email);
            await this.page.click('button:has-text("Next")');
            await this.delay();

            // Enter password
            await this.page.fill('input[type="password"]', this.password);
            await this.page.click('button:has-text("Next")');
            await this.page.waitForNavigation({ timeout: 30000 });

            this.isLoggedIn = true;
            logger.info('✅ Logged into YouTube');

        } catch (error) {
            logger.error('YouTube login failed:', error);
            throw error;
        }
    }

    async uploadVideo(video: YouTubeVideo): Promise<string> {
        if (!this.page || !this.isLoggedIn) {
            throw new Error('Bot not initialized');
        }

        logger.info(`Uploading video: ${video.title}`);

        try {
            // Navigate to YouTube Studio
            await this.page.goto('https://studio.youtube.com');
            await this.delay();

            // Click CREATE button
            await this.page.click('ytcp-button#create-icon');
            await this.delay();

            // Click "Upload videos"
            await this.page.click('tp-yt-paper-item:has-text("Upload videos")');
            await this.delay();

            // Upload file
            const fileInput = await this.page.locator('input[type="file"]');
            await fileInput.setInputFiles(video.videoPath);
            await this.delay(3000);

            // Fill details
            await this.page.fill('ytcp-mention-textbox[label="Title"]', video.title);
            await this.delay();

            await this.page.fill('ytcp-mention-textbox[label="Description"]',
                video.description + '\n\n' + video.tags.map(t => `#${t}`).join(' ')
            );
            await this.delay();

            // Upload thumbnail if provided
            if (video.thumbnailPath) {
                const thumbInput = await this.page.locator('input[type="file"][accept="image/*"]');
                await thumbInput.setInputFiles(video.thumbnailPath);
                await this.delay();
            }

            // Mark as Short if needed
            if (video.isShort) {
                // YouTube automatically detects shorts based on duration
                logger.info('Video will be detected as Short automatically');
            }

            // Click NEXT through steps
            for (let i = 0; i < 3; i++) {
                await this.page.click('ytcp-button#next-button');
                await this.delay();
            }

            // Select "Public" and publish
            await this.page.click('tp-yt-paper-radio-button[name="PUBLIC"]');
            await this.delay();

            await this.page.click('ytcp-button#done-button');
            await this.delay(5000);

            logger.info('✅ Video uploaded successfully');
            return 'https://youtube.com/shorts/PLACEHOLDER'; // Would get actual URL

        } catch (error) {
            logger.error('Failed to upload video:', error);
            throw error;
        }
    }

    async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            logger.info('YouTube bot closed');
        }
    }

    private async delay(ms = 2000): Promise<void> {
        await new Promise(resolve => setTimeout(resolve, ms));
    }
}
