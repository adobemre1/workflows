
import { YouTubeSocialBooster } from './youtube/social-booster';
import { logger } from './utils/logger';

async function verifySupremeStep6() {
    logger.info('🧪 SUPREME STEP 6: VERIFYING SOCIAL SYNC BOOST...');

    const booster = new YouTubeSocialBooster();
    const testUrl = "https://youtube.com/shorts/test_supreme_v4";
    const testTitle = "Supreme Viral Evolution Revealed! 👑";

    try {
        logger.info(`🔥 Triggering Social Boost for: ${testTitle}`);
        await booster.boostVideo(testUrl, testTitle);

        logger.info('✅ SUPREME STEP 6 PASSED: Social sync broadcast initiated successfully.');
        logger.info('NOTE: Check your Telegram/WhatsApp for the actual broadcast message.');
    } catch (error) {
        logger.error('❌ SUPREME STEP 6 FAILED:', error);
        process.exit(1);
    }
}

verifySupremeStep6();
