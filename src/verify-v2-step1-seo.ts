
import { YouTubeSEOAgent } from './youtube/seo-agent';
import { logger } from './utils/logger';

async function verifySEO() {
    logger.info('🧪 STEP 1: VERIFYING VIRAL SEO AGENT...');
    const seo = new YouTubeSEOAgent();

    const topic = "funny cat fails";

    try {
        const metadata = await seo.generateViralPackage(topic);

        logger.info('--- Viral SEO Report ---');
        logger.info(`Title: ${metadata.title}`);
        logger.info(`Keywords: ${metadata.keywords.join(', ')}`);
        logger.info(`Tags: ${metadata.tags.join(', ')}`);
        logger.info(`CTA: ${metadata.cta}`);

        if (metadata.title.length > 5 && metadata.tags.length > 5) {
            logger.info('✅ STEP 1 PASSED: Viral metadata generated successfully.');
        } else {
            throw new Error("Metadata generated but seems low quality (too short).");
        }
    } catch (error) {
        logger.error('❌ STEP 1 FAILED:', error);
        process.exit(1);
    }
}

verifySEO();
