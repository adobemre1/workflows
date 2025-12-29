
import { YouTubeManager } from './youtube/youtube-manager';
import { logger } from './utils/logger';

async function verifyApexStep4() {
    logger.info('🧪 APEX STEP 4: VERIFYING FULL SEO UPLOAD CYCLE...');

    const manager = new YouTubeManager();
    const testTopic = "Incredible Woodworking Hacks 2025";

    try {
        logger.info(`🔥 Launching Apex Cycle for: ${testTopic}`);
        const result = await manager.runAutomationCycle(testTopic);

        if (result.success) {
            logger.info(`✅ APEX STEP 4 PASSED: Video uploaded successfully!`);
            logger.info(`🔗 URL: ${result.url}`);
        } else {
            throw new Error(`Apex Cycle Failed: ${result.error}`);
        }
    } catch (error) {
        logger.error('❌ APEX STEP 4 FAILED:', error);
        process.exit(1);
    }
}

verifyApexStep4();
