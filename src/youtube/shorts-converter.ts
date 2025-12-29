
import ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { logger } from '../utils/logger';

const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

export class ShortsConverter {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(__dirname, '../../output/youtube/shorts');
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Converts any video to a vertical 9:16 aspect ratio suitable for YouTube Shorts.
     * Uses 'crop' or 'pad' logic to ensure 1080x1920 output.
     */
    async convertToVertical(inputPath: string): Promise<string> {
        logger.info(`📱 Converting to Vertical (Shorts): ${path.basename(inputPath)}`);

        const outputPath = path.join(this.outputDir, `shorts_${Date.now()}.mp4`);

        return new Promise((resolve, reject) => {
            // Logic: Pad or Crop to 9:16
            // Here we use a common filter: force_original_aspect_ratio=increase then crop
            ffmpeg(inputPath)
                .videoFilters([
                    'scale=1080:1920:force_original_aspect_ratio=increase',
                    'crop=1080:1920'
                ])
                .outputOptions('-c:v libx264')
                .outputOptions('-crf 23')
                .outputOptions('-preset veryfast')
                .output(outputPath)
                .on('end', () => {
                    logger.info(`✅ Vertical conversion complete: ${outputPath}`);
                    resolve(outputPath);
                })
                .on('error', (err) => {
                    logger.error('❌ Shorts conversion failed:', err);
                    reject(err);
                })
                .run();
        });
    }
}
