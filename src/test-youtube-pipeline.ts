
import { youtubeManager } from './youtube/youtube-manager';
import { logger } from './utils/logger';

async function testYouTubePipeline() {
    logger.info('🧪 Starting YouTube Pipeline Test...');

    // Test with a harmless, popular CC topic
    const topic = 'funny cats creative commons';

    try {
        // Run the cycle
        // Note: For real testing, we rely on the uploader.ts logic
        // If headless=false in uploader.ts, you will see the browser open.
        const result = await youtubeManager.runAutomationCycle(topic);

        if (result.success) {
            logger.info(`✅ PIPELINE SUCCESS: Video uploaded at ${result.url}`);
        } else {
            logger.error('❌ PIPELINE FAILED.', result.error);
        }

    } catch (error) {
        logger.error('❌ CRITICAL TEST ERROR:', error);
    }
}

testYouTubePipeline();
