
import { logger } from '../utils/logger';
import Parser from 'rss-parser';

export interface Trend {
    title: string;
    traffic: string;
    description: string;
    url: string;
    pubDate: string;
}

export class TrendScraper {
    private parser: Parser;

    constructor() {
        this.parser = new Parser({
            customFields: {
                item: ['ht:approx_traffic', 'ht:picture', 'description']
            },
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml'
            }
        });
    }

    async getTrends(geo: string = 'US'): Promise<Trend[]> {
        logger.info(`📈 Fetching trends for region: ${geo} using RSS Parser...`);

        try {
            const url = `https://trends.google.com/trends/trendingsearches/daily/rss?geo=${geo}`;
            const feed = await this.parser.parseURL(url);

            const trends: Trend[] = feed.items.map((item: any) => ({
                title: item.title,
                traffic: item['ht:approx_traffic'],
                description: item.description,
                url: item.link,
                pubDate: item.pubDate
            }));

            logger.info(`✅ Found ${trends.length} trending topics`);
            return trends;

        } catch (error) {
            logger.error(`Failed to fetch trends for ${geo}:`, error);
            return [];
        }
    }

    async getTopTrend(): Promise<Trend | null> {
        const trends = await this.getTrends();
        return trends.length > 0 ? trends[0] : null;
    }
}
