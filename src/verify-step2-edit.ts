
import { YouTubeEditor } from './youtube/editor';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep2() {
    logger.info('🧪 STEP 2: VERIFYING EDITOR...');
    const editor = new YouTubeEditor();

    // Find input file from Step 1
    const rawDir = path.join(__dirname, '../output/youtube/raw');
    const files = fs.readdirSync(rawDir).filter(f => f.endsWith('.mp4'));

    if (files.length === 0) {
        logger.error('❌ STEP 2 FAILED: No input files found from Step 1.');
        process.exit(1);
    }

    const inputPath = path.join(rawDir, files[0]);
    logger.info(`👉 Processing Input: ${inputPath}`);

    try {
        const outPath = await editor.createMontage([inputPath], "Verification Montage");

        if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
            logger.info(`✅ STEP 2 PASSED: Montage created at ${outPath}`);
        } else {
            throw new Error("Output file missing or empty");
        }

    } catch (error) {
        logger.error('❌ STEP 2 FAILED:', error);
        process.exit(1);
    }
}

verifyStep2();
