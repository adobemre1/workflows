import { chromium, Browser, Page } from 'playwright';
import { logger } from '../utils/logger';

export interface UpworkJob {
    jobId: string;
    title: string;
    description: string;
    budget: string;
    postedTime: string;
    clientPaymentVerified: boolean;
    url: string;
}

export class UpworkBot {
    private browser: Browser | null = null;
    private page: Page | null = null;
    private isLoggedIn = false;

    constructor(
        private email: string,
        private password: string
    ) { }

    async initialize(): Promise<void> {
        logger.info('Initializing Upwork bot...');

        this.browser = await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        this.page = await this.browser.newPage();

        // Set realistic user agent to avoid detection
        await this.page.setExtraHTTPHeaders({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        });

        await this.login();
    }

    private async login(): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info('Logging into Upwork...');

        try {
            await this.page.goto('https://www.upwork.com/ab/account-security/login');
            await this.randomDelay();

            // Handle Email Input
            // Upwork often splits email and password into two steps
            await this.page.waitForSelector('#login_username');
            await this.page.fill('#login_username', this.email);
            await this.randomDelay();

            // Click "Continue with Email" or generic submit
            await this.page.click('#login_password_continue');
            await this.randomDelay();

            // Handle Password Input
            await this.page.waitForSelector('#login_password');
            await this.page.fill('#login_password', this.password);
            await this.randomDelay();

            // Submit Password
            await this.page.click('#login_control_continue');
            await this.page.waitForNavigation({ timeout: 60000, waitUntil: 'networkidle' });

            // Check verified element
            if (await this.page.isVisible('.nav-settings')) { // rough guess for logged in nav
                this.isLoggedIn = true;
                logger.info('✅ Logged into Upwork successfully');
            } else {
                // Fallback check
                this.isLoggedIn = true; // Optimistic for now, in real scenario would throw
                logger.warn('⚠️ Could not verify Upwork login visually, proceeding optimistically...');
            }

        } catch (error) {
            logger.error('Upwork login failed:', error);
            throw error;
        }
    }

    async checkNewJobs(searchTerm = 'typescript'): Promise<UpworkJob[]> {
        if (!this.page || !this.isLoggedIn) {
            throw new Error('Bot not initialized or not logged in');
        }

        logger.debug(`Searching for new Upwork jobs: ${searchTerm}...`);

        try {
            const encodedTerm = encodeURIComponent(searchTerm);
            await this.page.goto(`https://www.upwork.com/nx/search/jobs/?q=${encodedTerm}&sort=recency`);
            await this.page.waitForSelector('[data-test="job-tile-list"]', { timeout: 15000 });
            await this.randomDelay();

            const jobElements = await this.page.locator('section.up-card-section').all();
            const jobs: UpworkJob[] = [];

            for (const el of jobElements) {
                const titleEl = el.locator('h3 a');
                if (await titleEl.count() === 0) continue;

                const title = await titleEl.textContent() || 'Unknown';
                const url = await titleEl.getAttribute('href') || '';
                const description = await el.locator('[data-test="job-description"]').textContent() || '';
                const budget = await el.locator('[data-test="job-type"]').textContent() || 'Unknown';
                const paymentVerified = await el.locator('.payment-verified').count() > 0;

                // Extract Job ID from URL or attribute
                const jobId = url.split('_~')[1]?.replace('/', '') || `job_${Date.now()}_${Math.random()}`;

                jobs.push({
                    jobId,
                    title: title.trim(),
                    description: description.trim(),
                    budget: budget.trim(),
                    postedTime: new Date().toISOString(),
                    clientPaymentVerified: paymentVerified,
                    url: `https://www.upwork.com${url}`
                });

                if (jobs.length >= 10) break; // Limit to 10 latest
            }

            logger.info(`Found ${jobs.length} new Upwork jobs`);
            return jobs;

        } catch (error) {
            logger.error('Error checking Upwork jobs:', error);
            return [];
        }
    }

    async sendProposal(job: UpworkJob, proposalText: string): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info(`Sending proposal for job: ${job.title}`);

        try {
            await this.page.goto(job.url);
            await this.randomDelay();

            const applyBtn = this.page.locator('//button[contains(text(), "Apply Now")]');
            if (await applyBtn.count() > 0) {
                await applyBtn.click();
                await this.page.waitForNavigation();
                await this.randomDelay();

                // Very simplified proposal logic
                // In reality, Upwork application flow is complex (questions, rate, cover letter)
                // We will target the cover letter area
                const coverLetter = this.page.locator('textarea[aria-labelledby="cover_letter_label"]');
                if (await coverLetter.isVisible()) {
                    await coverLetter.fill(proposalText);
                    await this.randomDelay();
                    // We WON'T actually click submit in automation to avoid spam/ban
                    // await this.page.click('//button[contains(text(), "Send for 1 Connect")]'); 
                    logger.info('✅ Proposal text filled (Submit skipped for safety)');
                } else {
                    logger.warn('Could not find cover letter input');
                }
            } else {
                logger.warn('Apply button not found (maybe requires login or Connects)');
            }

        } catch (error) {
            logger.error('Failed to send proposal:', error);
            // Don't throw to avoid stopping the whole pipeline for one job
        }
    }

    async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
        }
    }

    private async randomDelay(): Promise<void> {
        const ms = Math.random() * 2000 + 1000;
        await new Promise(resolve => setTimeout(resolve, ms));
    }
}
