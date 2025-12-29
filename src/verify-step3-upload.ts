
import { RobustYouTubeUploader } from './youtube/robust-uploader';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep3() {
    logger.info('🧪 STEP 3: VERIFYING UPLOADER (v3 Heuristic)...');

    // Check if Step 2 produced a montage
    const editedDir = path.join(__dirname, '../output/youtube/edited');
    // Find the most recent montage
    const files = fs.readdirSync(editedDir)
        .filter(f => f.startsWith('montage_') && f.endsWith('.mp4'))
        .sort((a, b) => fs.statSync(path.join(editedDir, b)).mtime.getTime() - fs.statSync(path.join(editedDir, a)).mtime.getTime());

    if (files.length === 0) {
        logger.error('❌ STEP 3 FAILED: No Edited Montage found from Step 2.');
        process.exit(1);
    }

    const montagePath = path.join(editedDir, files[0]);
    logger.info(`👉 Using Montage: ${montagePath}`);

    const title = 'Rigorous Verification: Funny Cats Tab Test #shorts';
    const description = 'Automated verification upload using Heuristic Tab Navigation. #automation';

    const uploader = new RobustYouTubeUploader();

    try {
        const url = await uploader.uploadVideo(montagePath, title, description);
        if (url && url.includes('youtu')) {
            logger.info(`✅ STEP 3 PASSED: Video Live at ${url}`);
        } else {
            throw new Error(`Upload finished but URL invalid: ${url}`);
        }
    } catch (error) {
        logger.error('❌ STEP 3 FAILED:', error);
        process.exit(1);
    }
}

verifyStep3();
