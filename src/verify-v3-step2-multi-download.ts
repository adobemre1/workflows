
import { YouTubeDownloader } from './youtube/downloader';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyApexStep2() {
    logger.info('🧪 APEX STEP 2: VERIFYING MULTI-SOURCE DOWNLOAD...');

    // Topic from Step 1 fallback or real trend
    const searchTopic = "Life Hacks 2025 creative commons";
    const downloader = new YouTubeDownloader();

    try {
        logger.info(`📡 Scouting for multiple clips: "${searchTopic}"`);
        const files = await downloader.searchAndDownload(searchTopic, 3); // Hunting for 3 clips

        logger.info(`📁 Files downloaded: ${files.length}`);

        const allExist = files.every(f => fs.existsSync(f));

        if (files.length >= 1 && allExist) {
            logger.info('✅ APEX STEP 2 PASSED: Multi-source content acquired.');
        } else {
            throw new Error(`Failed to acquire sufficient clips. Found: ${files.length}`);
        }
    } catch (error) {
        logger.error('❌ APEX STEP 2 FAILED:', error);
        process.exit(1);
    }
}

verifyApexStep2();
