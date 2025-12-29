
import { TrendScraper } from '../research/trend-scraper';
import { youtubeManager } from '../youtube/youtube-manager';
import { logger } from '../utils/logger';

export class SmartViralAgent {
    private trendScraper: TrendScraper;

    constructor() {
        this.trendScraper = new TrendScraper();
    }

    /**
     * Executes the full "Jack the Trend" cycle:
     * 1. Find what's trending.
     * 2. Find CC videos about it.
     * 3. Download, Edit, Upload.
     */
    async runViralCycle() {
        logger.info('🚀 Starting SMART VIRAL CYCLE...');

        try {
            // 1. Analyze Trends
            logger.info('📡 Phase 1: Global Trend Analysis...');
            const trends = await this.trendScraper.getTrends();

            let topic = "funny cats"; // Default fallback
            if (trends.length > 0) {
                // Pick the first viable trend (logic could be smarter here)
                topic = trends[0].title;
                logger.info(`🔥 Detected TOP Trend: "${topic}"`);
            } else {
                logger.warn('⚠️ No live trends found, using fallback: "funny cats"');
            }

            // 2. Execute YouTube Pipeline
            logger.info(`🎬 Phase 2: YouTube Execution for "${topic}"...`);
            const result = await youtubeManager.runAutomationCycle(topic);

            if (result.success) {
                logger.info('✅ VIRAL CYCLE SUCCESS: Content is Live!');
            } else {
                logger.error('❌ VIRAL CYCLE FAILED in Video Stage.', result.error);
            }

        } catch (error) {
            logger.error('❌ Smart Agent Crashed:', error);
        }
    }
}

// Singleton export
export const smartViralAgent = new SmartViralAgent();
