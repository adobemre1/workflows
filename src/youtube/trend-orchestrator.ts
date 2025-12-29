
import { TrendScraper, Trend } from '../research/trend-scraper';
import { YouTubeSEOAgent, ViralMetadata } from './seo-agent';
import { logger } from '../utils/logger';

export class YouTubeTrendOrchestrator {
    private scraper: TrendScraper;
    private seo: YouTubeSEOAgent;

    constructor() {
        this.scraper = new TrendScraper();
        this.seo = new YouTubeSEOAgent();
    }

    /**
     * Finds the absolute best trending topic and generates SEO metadata for it.
     */
    async getWinningTopic(geo: string = 'US'): Promise<{ topic: string, metadata: ViralMetadata }> {
        logger.info(`🔥 Orchestrating Apex Trend Research for ${geo}...`);

        const trends = await this.scraper.getTrends(geo);
        if (trends.length === 0) {
            logger.warn("⚠️ No trends found today, using high-performance fallback niches.");
            const fallbackTopic = "Life Hacks 2025";
            return { topic: fallbackTopic, metadata: await this.seo.generateViralPackage(fallbackTopic) };
        }

        // Pick the top trend (highest traffic)
        const topTrend = trends[0];
        logger.info(`📈 Leading Trend Located: "${topTrend.title}" with traffic: ${topTrend.traffic}`);

        const metadata = await this.seo.generateViralPackage(topTrend.title);
        return { topic: topTrend.title, metadata };
    }
}
