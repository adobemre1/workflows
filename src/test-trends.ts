
import { TrendScraper } from './research/trend-scraper';
import { logger } from './utils/logger';

async function testTrends() {
    const scraper = new TrendScraper();

    console.log('--- US TRENDS ---');
    const usTrends = await scraper.getTrends('US');
    usTrends.slice(0, 3).forEach((t, i) => {
        console.log(`${i + 1}. ${t.title} (${t.traffic})`);
    });

    console.log('\n--- TR TRENDS ---');
    const trTrends = await scraper.getTrends('TR');
    trTrends.slice(0, 3).forEach((t, i) => {
        console.log(`${i + 1}. ${t.title} (${t.traffic})`);
    });
}

testTrends();
