
import { YouTubeTrendOrchestrator } from './youtube/trend-orchestrator';
import { YouTubeManager } from './youtube/youtube-manager';
import { ViralContentAgent } from './agents/viral-content-agent';
import { logger } from './utils/logger';
import { notifications } from './notifications';
import cron from 'node-cron';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

dotenv.config();

/**
 * 👑 SUPREME OMNI-CHANNEL FACTORY
 * The ultimate autonomous engine for YouTube (Shorts) and Medium (Articles).
 */
export class SupremeController {
    private trendSync: YouTubeTrendOrchestrator;
    private videoFactory: YouTubeManager;
    private blogFactory: ViralContentAgent;

    constructor() {
        this.trendSync = new YouTubeTrendOrchestrator();
        this.videoFactory = new YouTubeManager();
        this.blogFactory = new ViralContentAgent();
    }

    /**
     * Executes one complete Supreme Cycle across all platforms.
     */
    async runSupremeCycle() {
        logger.info('🏁 SUPREME OMNI-CYCLE INITIATED...');

        try {
            // 🛑 Process Sanitization (Ensures clean browser state)
            try { execSync('taskkill /F /IM chrome.exe /T', { stdio: 'ignore' }); } catch (e) { }

            // 1. GLOBAL TREND RESEARCH
            logger.info('📡 Phase 1: Global Trend Research (Target: US/Global)...');
            const winner = await this.trendSync.getWinningTopic('US');
            logger.info(`✨ SUPREME TARGET ACQUIRED: "${winner.topic}"`);

            // 2. YOUTUBE SUPREME EVOLUTION (v4.0)
            logger.info('🎥 Phase 2: Launching YouTube Supreme Factory...');
            const ytResult = await this.videoFactory.runAutomationCycle(winner.topic);

            // 3. OMNI-CHANNEL BLOG SYNC
            logger.info('✍️ Phase 3: Synchronizing Blog Content (Medium)...');
            const blogResult = await this.blogFactory.autoGenerateFromTrends('US');

            // 4. NOTIFY SUPREME STATUS
            const statusMsg = `👑 <b>SUPREME CYCLE COMPLETE</b> 🚀\n\n` +
                `🎯 <b>Target:</b> ${winner.topic}\n` +
                `🎥 <b>YouTube:</b> ${ytResult.success ? 'LIVE ✅' : 'FAILED ❌'}\n` +
                `✍️ <b>Medium:</b> ${blogResult ? 'PUBLISHED ✅' : 'FAILED ❌'}\n\n` +
                `🔗 <b>Watch:</b> ${ytResult.url || 'N/A'}\n` +
                `#viral #otopilot #supreme`;

            await notifications.sendCustomMessage(statusMsg);
            logger.info('🏆 SUPREME OMNI-CYCLE SUCCESSFUL.');

        } catch (error) {
            logger.error('❌ Supreme Cycle Crashed:', error);
            await notifications.sendCustomMessage(`⚠️ <b>SUPREME FACTORY ERROR:</b> ${error}`);
        }
    }

    /**
     * Launches the 24/7 Auto-Pilot Engine.
     */
    async startAutoPilot() {
        logger.info('🛸 SUPREME AUTO-PILOT ACTIVATED (24/7 MODE).');

        // Initial Run
        await this.runSupremeCycle();

        // Schedule: Every 6 hours
        cron.schedule('0 */6 * * *', async () => {
            await this.runSupremeCycle();
        });

        logger.info('⏳ Engine idling... Next cycle in 6 hours.');
    }
}

// Global Launcher
if (require.main === module) {
    const controller = new SupremeController();
    controller.startAutoPilot();
}
