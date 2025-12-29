
import ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { logger } from '../utils/logger';

// Set ffmpeg path from the static binary
const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

export class YouTubeEditor {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(__dirname, '../../output/youtube/edited');
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
        logger.info(`🔍 FFmpeg Path: ${ffmpegPath}`);
        if (!fs.existsSync(ffmpegPath)) logger.error(`🚨 FFmpeg binary MISSING at: ${ffmpegPath}`);
    }

    /**
     * Creates a simple montage from a list of video files.
     * For MVP: It takes the first video, trims it, and adds a filter.
     */
    async createMontage(inputFiles: string[], title: string, overlayText?: string): Promise<string> {
        if (inputFiles.length === 0) throw new Error("No input files for montage");

        logger.info(`🎬 Starting montage creation for: ${title}`);

        const inputFile = inputFiles[0]; // MVP: single video processing
        const outputPath = path.join(this.outputDir, `montage_${Date.now()}.mp4`);

        return new Promise((resolve, reject) => {
            let command = ffmpeg(inputFile)
                .setStartTime('00:00:10') // Skip first 10s (intro)
                .setDuration(30);         // Take 30s clips (Shorts friendly)

            const videoFilters: any[] = [
                { filter: 'fade', options: 'in:0:30' },  // Fade in
                { filter: 'eq', options: 'saturation=1.2:contrast=1.1' } // Enhance colors
            ];

            // Add Viral Overlay Text if provided
            if (overlayText) {
                // Sanitize text: Remove problematic characters and emojis for basic ffmpeg compatibility
                const sanitizedText = overlayText.replace(/[:'\\!]/g, '').replace(/[^\x00-\x7F]/g, '').trim();

                if (sanitizedText.length > 0) {
                    videoFilters.push({
                        filter: 'drawtext',
                        options: {
                            text: sanitizedText,
                            fontcolor: 'white',
                            fontsize: 48,
                            box: 1,
                            boxcolor: 'black@0.5',
                            boxborderw: 5,
                            x: '(w-text_w)/2',
                            y: '(h-text_h)/1.4'
                        }
                    });
                }
            }

            command
                .videoFilters(videoFilters)
                .output(outputPath)
                .on('end', () => {
                    logger.info(`✅ Montage created: ${outputPath}`);
                    resolve(outputPath);
                })
                .on('error', (err) => {
                    logger.error('❌ Editor failed:', err);
                    reject(err);
                })
                .run();
        });
    }

    /**
     * Creates a SUPREME viral compilation from multiple video clips.
     * 1. Standardizes all clips to 1080x1920 (Shorts format).
     * 2. Injects a high-impact 'Viral Hook' on the first clip.
     * 3. Merges for maximum retention using raw FFmpeg execution.
     */
    async createApexMontage(inputFiles: string[], title: string, overlayText?: string): Promise<string> {
        const { execSync } = require('child_process');
        if (inputFiles.length === 0) throw new Error("No input files for montage");

        const clipsToPrepare = inputFiles.slice(0, 3);
        const tempDir = path.join(this.outputDir, `temp_${Date.now()}`);
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const preparedClips: string[] = [];

        try {
            // Phase 1: Standardize each clip RAW + Inject Viral Hook on first clip
            for (let i = 0; i < clipsToPrepare.length; i++) {
                const input = clipsToPrepare[i];
                const output = path.join(tempDir, `clip_${i}.ts`);

                logger.info(`🎞️  Supreme Prepare ${i + 1}/${clipsToPrepare.length}: ${path.basename(input)}`);

                // SATURATION BOOST: Algorithm loves vibrant colors
                let filters = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=saturation=1.5:contrast=1.3";

                // SUPREME HOOK: Burn text into the first few seconds of the first clip
                if (i === 0 && overlayText) {
                    const cleanHook = overlayText.toUpperCase().replace(/[^\x00-\x7F]/g, '').substring(0, 30);
                    filters += `,drawtext=text='${cleanHook}':fontcolor=yellow:fontsize=120:box=1:boxcolor=black@0.6:boxborderw=10:x=(w-text_w)/2:y=(h-text_h)/2.2`;
                }

                // Raw FFmpeg command for speed and reliability
                const cmd = `"${ffmpegPath}" -y -ss 00:00:02 -t 10 -i "${input}" -vf "${filters}" -c:v libx264 -preset superfast -crf 23 -c:a aac -ar 44100 -f mpegts "${output}"`;

                execSync(cmd, { stdio: 'pipe' });
                preparedClips.push(output);
            }

            // Phase 2: Merge standardized clips
            logger.info('🔗 Supreme Concat Loop...');
            const finalPath = path.join(this.outputDir, `supreme_final_${Date.now()}.mp4`);
            const concatString = preparedClips.join('|');
            const mergeCmd = `"${ffmpegPath}" -y -i "concat:${concatString}" -c copy -bsf:a aac_adtstoasc "${finalPath}"`;

            execSync(mergeCmd, { stdio: 'pipe' });

            logger.info(`🏆 SUPREME MONTAGE SUCCESS: ${finalPath}`);
            return finalPath;

        } catch (error: any) {
            const stderr = error.stderr?.toString();
            logger.error('❌ Supreme Editor Failure:', error.message);
            if (stderr) logger.error('FFmpeg Stderr:', stderr);
            throw error;
        }
    }
}
