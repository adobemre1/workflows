
import { YouTubeEditor } from './youtube/editor';
import { ShortsConverter } from './youtube/shorts-converter';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyApexStep3() {
    logger.info('🧪 APEX STEP 3: VERIFYING VERTICAL SHORTS MONTAGE...');

    const editor = new YouTubeEditor();
    const converter = new ShortsConverter();

    // 1. Get files from Step 2 (raw output)
    const rawDir = path.join(__dirname, '../output/youtube/raw');
    const clips = fs.readdirSync(rawDir)
        .filter(f => f.endsWith('.mp4'))
        .map(f => path.join(rawDir, f));

    if (clips.length === 0) {
        logger.error('❌ APEX STEP 3 FAILED: No input clips found.');
        process.exit(1);
    }

    try {
        // 2. Create Apex Montage
        logger.info('🎬 Creating Apex Compilation...');
        const montagePath = await editor.createApexMontage(clips, "Apex Viral Test", "CRAZY LIFE HACK!");

        // 3. Convert to Vertical
        logger.info('📱 Converting to Vertical 9:16...');
        const shortsPath = await converter.convertToVertical(montagePath);

        if (fs.existsSync(shortsPath) && fs.statSync(shortsPath).size > 1000) {
            logger.info(`✅ APEX STEP 3 PASSED: Vertical Short created at ${shortsPath}`);
        } else {
            throw new Error("Shorts conversion output missing or too small.");
        }
    } catch (error) {
        logger.error('❌ APEX STEP 3 FAILED:', error);
        process.exit(1);
    }
}

verifyApexStep3();
