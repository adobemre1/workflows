
import { RobustYouTubeUploader } from './youtube/robust-uploader';
import { logger } from './utils/logger';
import * as path from 'path';

async function debugStep3() {
    logger.info('🧪 DEBUGGING STEP 3 UPLOAD...');

    // Using the file created during failed E2E
    const montagePath = path.join(__dirname, '../output/youtube/edited/montage_1767011881492.mp4');
    const title = 'Best of funny cats creative commons 2025 - Amazing Moments #shorts';
    const description = 'Debug upload. #test';

    const uploader = new RobustYouTubeUploader();

    try {
        const url = await uploader.uploadVideo(montagePath, title, description);
        logger.info(`✅ DEBUG SUCCESS: ${url}`);
    } catch (error: any) {
        logger.error('❌ DEBUG FAILED:', error);
        if (error.stack) logger.error(error.stack);
    }
}

debugStep3();
