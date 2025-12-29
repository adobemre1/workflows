
import { ViralContentAgent } from './agents/viral-content-agent';
import { logger } from './utils/logger';
import { advancedBot } from './notifications/advanced-telegram';
import dotenv from 'dotenv';
import cron from 'node-cron';

dotenv.config();

/**
 * 🚀 eCy AUTO-PILOT CORE
 * Handles Trend Jacking & Telegram. WhatsApp is handled by parent wrapper (start_engine.js).
 */
async function startAutoPilot() {
    console.log('\n=================================================');
    console.log('🛸 eCy CORE ACTIVATED');
    console.log('=================================================\n');

    // 1. Start Telegram
    await advancedBot.start();

    const agent = new ViralContentAgent();

    // Notify Start
    await advancedBot.sendMessage(
        `🛸 <b>OTOPİLOT AKTİF</b>\n\n` +
        `Sistem tam otonom moda geçti.\n` +
        `WhatsApp köprüsü ana süreçte (start_engine.js) çalışıyor.`
    );

    async function runCycle() {
        try {
            logger.info('⏰ Scheduled Cycle Starting...');
            await agent.autoGenerateFromTrends('US');
            await advancedBot.sendMessage(`✅ <b>Otomatik Döngü Tamamlandı.</b>`);
        } catch (error) {
            logger.error('Auto-Pilot Error:', error);
            await advancedBot.sendMessage(`⚠️ <b>Otopilot Hatası:</b> ${error}`);
        }
    }

    // Run once immediately
    await runCycle();

    // Schedule: Every 6 hours
    cron.schedule('0 */6 * * *', () => {
        runCycle();
    });

    logger.info('⏳ Waiting for next cron job...');
}

startAutoPilot();
