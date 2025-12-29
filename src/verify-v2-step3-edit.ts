
import { YouTubeEditor } from './youtube/editor';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep3() {
    logger.info('🧪 STEP 3: VERIFYING VIRAL EDITING...');
    const editor = new YouTubeEditor();

    // Use the file from Step 2
    const rawDir = path.join(__dirname, '../output/youtube/raw');
    const files = fs.readdirSync(rawDir).filter(f => f.endsWith('.mp4'));

    if (files.length === 0) {
        logger.error('❌ STEP 3 FAILED: No input files found in output/youtube/raw.');
        process.exit(1);
    }

    const inputPath = path.join(rawDir, files[0]);
    logger.info(`👉 Processing Input: ${inputPath}`);

    try {
        const viralText = "WAIT FOR THE END! 😱🔥";
        const outPath = await editor.createMontage([inputPath], "Viral Verification Edit", viralText);

        if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
            logger.info(`✅ STEP 2 PASSED: Viral Montage created at ${outPath}`);
        } else {
            throw new Error("Output file missing or empty");
        }

    } catch (error) {
        logger.error('❌ STEP 3 FAILED:', error);
        process.exit(1);
    }
}

verifyStep3();
