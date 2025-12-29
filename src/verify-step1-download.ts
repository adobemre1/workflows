
import { YouTubeDownloader } from './youtube/downloader';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep1() {
    logger.info('🧪 STEP 1: VERIFYING DOWNLOADER...');
    const downloader = new YouTubeDownloader();

    // Clean output dir first to be sure
    const outDir = path.join(__dirname, '../output/youtube/raw');
    if (fs.existsSync(outDir)) {
        const files = fs.readdirSync(outDir);
        for (const file of files) fs.unlinkSync(path.join(outDir, file));
    }

    try {
        // Use a very specific query to find a small file quickly
        const query = "test video creative commons";

        const files = await downloader.searchAndDownload(query, 1);

        if (files.length > 0 && fs.existsSync(files[0])) {
            const size = fs.statSync(files[0]).size;
            logger.info(`✅ STEP 1 PASSED: Downloaded ${path.basename(files[0])} (${size} bytes)`);
            if (size < 1000) throw new Error("File too small, possibly corrupt");
        } else {
            throw new Error("No file downloaded");
        }
    } catch (error) {
        logger.error('❌ STEP 1 FAILED:', error);
        process.exit(1);
    }
}

verifyStep1();
