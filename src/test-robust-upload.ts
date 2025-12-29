
import { RobustYouTubeUploader } from './youtube/robust-uploader';
import { logger } from './utils/logger';
import * as path from 'path';

async function testRobustUpload() {
    logger.info('🛡️ TESTING ROBUST UPLOAD...');

    // Reuse existing montage
    const montagePath = path.join(__dirname, '../output/youtube/edited/montage_1767009471851.mp4');
    const title = "Robust Test: Best of funny cats #shorts";
    const description = "Testing the new Robust Uploader with XPath logic. #viral #test";

    const uploader = new RobustYouTubeUploader();

    try {
        const url = await uploader.uploadVideo(montagePath, title, description);
        logger.info(`✅ ROBUST TEST PASSED! Video URL: ${url}`);
    } catch (error) {
        logger.error('❌ ROBUST TEST FAILED:', error);
    }
}

testRobustUpload();
