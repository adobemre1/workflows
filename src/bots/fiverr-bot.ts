import { chromium, Browser, Page } from 'playwright';
import { logger } from '../utils/logger';

export interface FiverrOrder {
    orderId: string;
    buyerId: string;
    buyerName: string;
    serviceType: string;
    description: string;
    price: number;
    deadline: Date;
    requirements?: Record<string, any>;
}

export class FiverrBot {
    private browser: Browser | null = null;
    private page: Page | null = null;
    private isLoggedIn = false;

    constructor(
        private email: string,
        private password: string
    ) { }

    async initialize(): Promise<void> {
        logger.info('Initializing Fiverr bot...');

        this.browser = await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        this.page = await this.browser.newPage();

        // Set realistic user agent
        await this.page.setExtraHTTPHeaders({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        });

        await this.login();
    }

    private async login(): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info('Logging into Fiverr...');

        try {
            await this.page.goto('https://www.fiverr.com/login');
            await this.randomDelay();

            // Fill login form
            await this.page.fill('input[name="username"]', this.email);
            await this.randomDelay();
            await this.page.fill('input[name="password"]', this.password);
            await this.randomDelay();

            // Submit
            await this.page.click('button[type="submit"]');
            await this.page.waitForNavigation({ timeout: 30000 });

            // Check if logged in
            const isSuccess = await this.page.locator('[data-testid="user-menu"]').isVisible();

            if (isSuccess) {
                this.isLoggedIn = true;
                logger.info('✅ Logged into Fiverr successfully');
            } else {
                throw new Error('Login failed - user menu not found');
            }

        } catch (error) {
            logger.error('Fiverr login failed:', error);
            throw error;
        }
    }

    async checkNewOrders(): Promise<FiverrOrder[]> {
        if (!this.page || !this.isLoggedIn) {
            throw new Error('Bot not initialized or not logged in');
        }

        logger.debug('Checking for new Fiverr orders...');

        try {
            await this.page.goto('https://www.fiverr.com/inbox');
            await this.randomDelay();

            // Look for orders with "Active" status
            const orderElements = await this.page.locator('[data-type="order"][data-status="active"]').all();

            const orders: FiverrOrder[] = [];

            for (const el of orderElements) {
                const orderId = await el.getAttribute('data-order-id');
                const buyerName = await el.locator('.buyer-name').textContent();
                const description = await el.locator('.order-description').textContent();
                const priceText = await el.locator('.order-price').textContent();

                if (orderId && buyerName && description) {
                    orders.push({
                        orderId,
                        buyerId: orderId, // Simplified
                        buyerName: buyerName.trim(),
                        serviceType: this.detectServiceType(description),
                        description: description.trim(),
                        price: parseFloat(priceText?.replace(/[^0-9.]/g, '') || '0'),
                        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours default
                    });
                }
            }

            logger.info(`Found ${orders.length} active orders`);
            return orders;

        } catch (error) {
            logger.error('Error checking Fiverr orders:', error);
            return [];
        }
    }

    async sendMessage(buyerId: string, message: string): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info(`Sending message to buyer ${buyerId}`);

        try {
            // Navigate to conversation
            await this.page.goto(`https://www.fiverr.com/inbox/${buyerId}`);
            await this.randomDelay();

            // Type message
            await this.page.fill('textarea[name="message"]', message);
            await this.randomDelay();

            // Send
            await this.page.click('button[data-type="send"]');
            await this.randomDelay();

            logger.info('✅ Message sent');
        } catch (error) {
            logger.error('Failed to send message:', error);
        }
    }

    async deliverOrder(orderId: string, files: string[]): Promise<void> {
        if (!this.page) throw new Error('Page not initialized');

        logger.info(`Delivering order ${orderId}`);

        try {
            await this.page.goto(`https://www.fiverr.com/orders/${orderId}`);
            await this.randomDelay();

            // Upload files
            for (const file of files) {
                const fileInput = await this.page.locator('input[type="file"]');
                await fileInput.setInputFiles(file);
                await this.randomDelay();
            }

            // Add delivery message
            await this.page.fill('textarea[name="delivery-message"]',
                'Thank you for your order! I\'ve completed your request. Please review and let me know if you need any revisions.'
            );
            await this.randomDelay();

            // Submit delivery
            await this.page.click('button[data-action="deliver"]');
            await this.page.waitForNavigation();

            logger.info('✅ Order delivered successfully');
        } catch (error) {
            logger.error('Failed to deliver order:', error);
            throw error;
        }
    }

    async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            logger.info('Fiverr bot closed');
        }
    }

    private detectServiceType(description: string): string {
        const lower = description.toLowerCase();

        if (lower.includes('logo')) return 'logo_design';
        if (lower.includes('blog') || lower.includes('article')) return 'blog_writing';
        if (lower.includes('voice')) return 'voice_over';
        if (lower.includes('business plan')) return 'business_plan';
        if (lower.includes('social media')) return 'social_media';

        return 'general';
    }

    private async randomDelay(): Promise<void> {
        const ms = Math.random() * 2000 + 1000; // 1-3 seconds
        await new Promise(resolve => setTimeout(resolve, ms));
    }
}
