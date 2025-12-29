
import { smartViralAgent } from './agents/smart-viral-agent';
import { logger } from './utils/logger';

async function activateViralMode() {
    logger.info('🌪️  ACTIVATING VIRAL MODE...');
    logger.info('System will now:');
    logger.info('1. Scan for Global Trends');
    logger.info('2. Hunt for Creative Commons Content');
    logger.info('3. Montage, Remix, and Enhance');
    logger.info('4. Auto-Publish to YouTube Channel');

    try {
        await smartViralAgent.runViralCycle();
    } catch (error) {
        logger.error('❌ FATAL ERROR in Viral Mode:', error);
    }
}

activateViralMode();
