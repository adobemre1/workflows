
import { YouTubeTrendOrchestrator } from './youtube/trend-orchestrator';
import { YouTubeManager } from './youtube/youtube-manager';
import { logger } from './utils/logger';

async function verifyApexStep5() {
    logger.info('🚀 APEX STEP 5: VERIFYING FULL AUTONOMOUS VIRAL FACTORY...');

    const orchestrator = new YouTubeTrendOrchestrator();
    const manager = new YouTubeManager();

    try {
        // 1. Autonomous Trend Selection
        logger.info('📡 Step 1: Scanning for high-velocity trends...');
        const winningInfo = await orchestrator.getWinningTopic('US'); // Global Trend Sync
        logger.info(`🎯 Target Locked: "${winningInfo.topic}"`);

        // 2. Launch Full Automation Cycle
        logger.info('🔥 Step 2: Launching Autonomous Apex Cycle...');
        const result = await manager.runAutomationCycle(winningInfo.topic);

        if (result.success) {
            logger.info('🏆 APEX STEP 5 PASSED: Full Autonomous Loop Success!');
            logger.info(`🔗 Live Viral Video: ${result.url}`);
        } else {
            throw new Error(`Autonomous Loop Failed: ${result.error}`);
        }
    } catch (error) {
        logger.error('❌ APEX STEP 5 FAILED:', error);
        process.exit(1);
    }
}

verifyApexStep5();
