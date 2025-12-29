import { TrendScraper } from '../research/trend-scraper';
import { freeAI } from '../ai/free-provider';
import { logger } from '../utils/logger';
import { MediumBot } from '../bots/medium-bot'; // Import Real Bot
import dotenv from 'dotenv';

dotenv.config();

export class ViralContentAgent {
    private scraper: TrendScraper;

    constructor() {
        this.scraper = new TrendScraper();
    }

    async autoGenerateFromTrends(geo: string = 'US'): Promise<void> {
        logger.info('🚀 STRATEGY: Viral Trend Jacking Loop (REAL MODE)');

        // 1. Get Top Trend
        const trend = await this.scraper.getTopTrend();
        if (!trend) {
            logger.warn('No viral trends found. Sleeping...');
            return;
        }

        logger.info(`🔥 TARGET: "${trend.title}" (${trend.traffic} searches)`);

        // 2. Generate Content
        logger.info('🧠 AI: Generating optimized content...');
        const articleContent = await freeAI.generateBlogPost(trend.title);

        // 3. REAL PUBLISH TO MEDIUM
        try {
            await this.publishToMedium(trend.title, articleContent);
        } catch (error) {
            logger.error('❌ Publishing failed:', error);
        }
    }

    private async publishToMedium(title: string, content: string): Promise<void> {
        const email = process.env.MEDIUM_EMAIL;
        const password = process.env.MEDIUM_PASSWORD;

        if (!email || !password) {
            throw new Error('Medium credentials missing in .env');
        }

        logger.info('📤 Initiating Medium Bot for REAL publication...');
        const bot = new MediumBot(email, password);

        try {
            await bot.initialize(); // Opens browser, logs in
            await bot.publishArticle({
                title: title,
                content: content,
                tags: ['Technology', 'AI', 'Innovation', 'Future', 'Trends']
            });
            logger.info('✅ Published successfully to Medium!');
        } catch (e) {
            throw e;
        } finally {
            await bot.close();
        }
    }

    // Twitter placeholder for now
    private async publishToTwitter(topic: string, tweets: string[]): Promise<void> {
        logger.info('🐦 (Twitter integration coming soon)');
    }
}
