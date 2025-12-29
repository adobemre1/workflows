
import { ViralContentAgent } from './agents/viral-content-agent';
import { logger } from './utils/logger';
import { advancedBot } from './notifications/advanced-telegram';
import { whatsappBridge } from './integration/whatsapp-bridge';
import dotenv from 'dotenv';
import cron from 'node-cron';

dotenv.config();

/**
 * 🚀 eCy AUTO-PILOT
 * Fully autonomous loop 24/7.
 */
async function startAutoPilot() {
    console.log('\n=================================================');
    console.log('🛸 eCy AUTO-PILOT ACTIVATED - (OMNI-CHANNEL MODE)');
    console.log('=================================================\n');

    // 1. Start Telegram
    await advancedBot.start();

    // 2. Start WhatsApp
    whatsappBridge.start().catch(e => logger.error('WhatsApp failed:', e));

    const agent = new ViralContentAgent();

    // Notify Start
    await advancedBot.sendMessage(
        `🛸 <b>OTOPİLOT AKTİF</b>\n\n` +
        `Sistem tam otonom moda geçti.\n` +
        `Her 4 saatte bir trendleri tarayıp Medium'a makale basacak.`
    );

    async function runCycle() {
        try {
            logger.info('⏰ Scheduled Cycle Starting...');
            await agent.autoGenerateFromTrends('US'); // Global trends (English)

            // Notify Success
            await advancedBot.sendMessage(`✅ <b>Otomatik Döngü Tamamlandı:</b> İçerik yayınlandı.`);
        } catch (error) {
            logger.error('Auto-Pilot Error:', error);
            await advancedBot.sendMessage(`⚠️ <b>Otopilot Hatası:</b> ${error}`);
        }
    }

    // Run once immediately on start
    await runCycle();

    // Schedule: Every 6 hours (0 */6 * * *)
    cron.schedule('0 */6 * * *', () => {
        runCycle();
    });

    logger.info('⏳ Waiting for next cron job...');
}

startAutoPilot();
