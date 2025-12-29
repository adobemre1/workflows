
import { YouTubeSEOAgent } from './youtube/seo-agent';
import { RobustYouTubeUploader } from './youtube/robust-uploader';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep4() {
    logger.info('🧪 STEP 4: VERIFYING SEO METADATA UPLOAD...');

    // 1. Get metadata from earlier session or fresh research
    const seo = new YouTubeSEOAgent();
    const metadata = await seo.generateViralPackage("funny cat fails 2025");

    // 2. Find the montage from Step 3
    const editedDir = path.join(__dirname, '../output/youtube/edited');
    const files = fs.readdirSync(editedDir).filter(f => f.startsWith('montage_')).sort().reverse();

    if (files.length === 0) {
        logger.error('❌ STEP 4 FAILED: No edited montages found.');
        process.exit(1);
    }

    const montagePath = path.join(editedDir, files[0]);
    logger.info(`👉 Uploading: ${montagePath}`);
    logger.info(`👉 Title: ${metadata.title}`);
    logger.info(`👉 Tags: ${metadata.tags.join(', ')}`);

    const uploader = new RobustYouTubeUploader();

    try {
        const url = await uploader.uploadVideo(
            montagePath,
            metadata.title,
            metadata.description,
            metadata.tags
        );

        logger.info(`✅ STEP 4 PASSED: Video uploaded with SEO at: ${url}`);
    } catch (error) {
        logger.error('❌ STEP 4 FAILED:', error);
        process.exit(1);
    }
}

verifyStep4();
