
import { YouTubeTrendOrchestrator } from './youtube/trend-orchestrator';
import { logger } from './utils/logger';

async function verifyApexStep1() {
    logger.info('🧪 APEX STEP 1: VERIFYING TREND-SYNC SEO...');

    const orchestrator = new YouTubeTrendOrchestrator();

    try {
        const winningInfo = await orchestrator.getWinningTopic('US'); // Can change geo if needed

        logger.info(`🎯 Selected Trending Topic: "${winningInfo.topic}"`);
        logger.info(`📝 Apex Viral Title: "${winningInfo.metadata.title}"`);
        logger.info(`🏷️ Apex Tags: ${winningInfo.metadata.tags.slice(0, 5).join(', ')}...`);

        if (winningInfo.topic && winningInfo.metadata.title) {
            logger.info('✅ APEX STEP 1 PASSED: Real-time trend hooked and optimized.');
        } else {
            throw new Error("Missing trend or metadata.");
        }
    } catch (error) {
        logger.error('❌ APEX STEP 1 FAILED:', error);
        process.exit(1);
    }
}

verifyApexStep1();
