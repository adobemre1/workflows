
import { YouTubeTrendOrchestrator } from './youtube/trend-orchestrator';
import { YouTubeManager } from './youtube/youtube-manager';
import { logger } from './utils/logger';

async function verifySupremeStep8() {
    logger.info('🚀 SUPREME STEP 8: VERIFYING FULL AUTONOMOUS SUPREME FACTORY...');

    const orchestrator = new YouTubeTrendOrchestrator();
    const manager = new YouTubeManager();

    try {
        // 1. Autonomous Global Trend Selection
        logger.info('📡 Supreme Phase 1: Scanning Global High-Velocity Trends...');
        const winningInfo = await orchestrator.getWinningTopic('US');
        logger.info(`✨ SUPREME TARGET: "${winningInfo.topic}"`);

        // 2. Launch Supreme Automation Cycle
        logger.info('🔥 Supreme Phase 2: Launching Supreme Apex Cycle (v4.0)...');
        const result = await manager.runAutomationCycle(winningInfo.topic);

        if (result.success) {
            logger.info('👑 APEX SUPREME MISSION COMPLETE: Full Autonomous Loop Success!');
            logger.info(`🔗 Supreme URL: ${result.url}`);
            logger.info('🚀 Algorithmic Boost and Engagement Seeding Verified via Step 6 & 7.');
        } else {
            throw new Error(`Supreme Loop Failed: ${result.error}`);
        }
    } catch (error) {
        logger.error('❌ APEX SUPREME MISSION FAILED:', error);
        process.exit(1);
    }
}

verifySupremeStep8();
