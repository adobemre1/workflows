import { YouTubeTrendOrchestrator } from './youtube/trend-orchestrator';
import { YouTubeManager } from './youtube/youtube-manager';
import { ViralContentAgent } from './agents/viral-content-agent';
import { logger } from './utils/logger';
import { logService } from './monitoring/log-service';
import { notifications } from './notifications';
import cron from 'node-cron';
import dotenv from 'dotenv';
import { execSync } from 'child_process';
import { UpworkBot } from './bots/upwork-bot'; // Added UpworkBot

dotenv.config();

/**
 * 👑 SUPREME OMNI-CHANNEL FACTORY
 * The ultimate autonomous engine for YouTube (Shorts) and Medium (Articles).
 */
export class SupremeController {
    private trendSync: YouTubeTrendOrchestrator;
    private videoFactory: YouTubeManager;
    private blogFactory: ViralContentAgent;
    private upworkBot: UpworkBot; // Added Bot

    constructor() {
        this.trendSync = new YouTubeTrendOrchestrator();
        this.videoFactory = new YouTubeManager();
        this.blogFactory = new ViralContentAgent();
        this.upworkBot = new UpworkBot(process.env.UPWORK_EMAIL || '', process.env.UPWORK_PASSWORD || ''); // Initialize
    }

    /**
     * Executes one complete Supreme Cycle across all platforms.
     */
    async runSupremeCycle(lang: string = 'en', dryRun: boolean = false) {
        const platformLang = lang.toUpperCase();
        logService.push(`🏁 SUPREME OMNI-CYCLE INITIATED (${platformLang})...`, "info");
        logger.info('🧠 MASTER PROMPT ARCHITECTURE: ACTIVE');

        try {
            // 0. Wire Social Dispatcher
            const { socialDispatcher } = require('./integration/social-dispatcher');

            // 1. GLOBAL TREND RESEARCH
            logService.push(`📡 Phase 1: Trend Research (Target: ${platformLang})...`, "info");
            const targetRegion = lang === 'tr' ? 'TR' : 'US';
            const winner = await this.trendSync.getWinningTopic(targetRegion);
            logService.push(`✨ SUPREME TARGET ACQUIRED: "${winner.topic}"`, "info");

            // 2. YOUTUBE SUPREME EVOLUTION (v4.0)
            logger.info(`🎥 Phase 2: Launching YouTube Supreme Factory... (DryRun: ${dryRun})`);
            const ytResult = await this.videoFactory.runAutomationCycle(winner.topic, dryRun);

            // 3. OMNI-CHANNEL BLOG SYNC
            logger.info('✍️ Phase 3: Synchronizing Blog Content (Medium)...');
            const blogResult = await this.blogFactory.autoGenerateFromTrends(targetRegion, lang);

            // 4. REVENUE EXPANSION (Upwork)
            logger.info('💼 Phase 4: Scanning Freelance Markets (Upwork)...');
            let upworkJobs = [];
            if (!dryRun && process.env.UPWORK_EMAIL) {
                try {
                    await this.upworkBot.initialize();
                    upworkJobs = await this.upworkBot.checkNewJobs(winner.topic); // Search related to trend
                    await this.upworkBot.close();
                } catch (e) { logger.warn('Upwork Cycle Skipped:', e); }
            } else {
                logger.info('   > Upwork Scan (Dry Run/No Auth): SKIPPED');
            }

            // 5. SOCIAL DISPATCH (Twitter/Instagram)
            logger.info('🌐 Phase 5: Social Kingdom Dispatch...');
            await socialDispatcher.dispatch({
                text: `🔥 New Content: ${winner.topic}! #supreme #viral`,
                platform: 'all'
            });

            // 5. NOTIFY SUPREME STATUS
            const statusMsg = `👑 <b>SUPREME CYCLE COMPLETE (${platformLang})</b> 🚀\n\n` +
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
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');

    if (args.includes('--run-once')) {
        logger.info(`🚀 Single Run Mode Detected (DryRun: ${dryRun})`);
        controller.runSupremeCycle('en', dryRun).then(() => {
            logger.info("✅ Single Run Complete. Exiting.");
            process.exit(0);
        });
    } else {
        controller.startAutoPilot();
    }
}
