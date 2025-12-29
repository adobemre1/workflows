
import { youtubeManager } from './youtube/youtube-manager';
import { logger } from './utils/logger';

async function testViralPipeline() {
    logger.info('🧪 Starting FINAL VIRAL PIPELINE E2E TEST...');

    // A topic that usually has lots of CC content and viral potential
    const topic = 'crazy woodworking fails 2025';

    try {
        const result = await youtubeManager.runAutomationCycle(topic);

        if (result.success) {
            logger.info(`✅ VIRAL PIPELINE SUCCESS: Video uploaded at ${result.url}`);
            logger.info(`🎯 Title Used: ${result.metadata?.title}`);
        } else {
            logger.error('❌ VIRAL PIPELINE FAILED.', result.error);
        }

    } catch (error) {
        logger.error('❌ CRITICAL VIRAL TEST ERROR:', error);
    }
}

testViralPipeline();
