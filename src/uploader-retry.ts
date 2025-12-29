
import { YouTubeUploader } from './youtube/uploader';
import { logger } from './utils/logger';
import * as path from 'path';

async function retryUpload() {
    logger.info('🔄 RETRYING UPLOAD ONLY...');

    // Path TO THE EXISTING MONTAGE (Hardcoded from previous log for this specific retry)
    const montagePath = path.join(__dirname, '../output/youtube/edited/montage_1767009471851.mp4');
    const title = "Best of funny cats 2025 - Amazing Moments #shorts";
    const description = "Enjoy this amazing compilation about funny cats. #viral #shorts #funnycats\n\nCreative Commons Content.";

    const uploader = new YouTubeUploader();

    try {
        const url = await uploader.uploadVideo(montagePath, title, description);
        logger.info(`✅ RETRY SUCCESS! Video is live: ${url}`);
    } catch (error) {
        logger.error('❌ RETRY FAILED again:', error);
        // Keep process open for inspection if needed
        logger.info('⏳ Process will stay open for 60s for debugging...');
        await new Promise(r => setTimeout(r, 60000));
    }
}

retryUpload();
