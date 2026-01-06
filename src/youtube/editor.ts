
import ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { logger } from '../utils/logger';

const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

// Windows-specific font path to bypass Fontconfig errors
const WIN_FONT_PATH = 'C:/Windows/Fonts/arial.ttf';
const FONT_SAFE_PATH = fs.existsSync(WIN_FONT_PATH) ? WIN_FONT_PATH : 'arial';


import { streamManager } from '../lib/stream-manager';

export class YouTubeEditor {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(__dirname, '../../output/youtube/edited');
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    async createMontage(inputFiles: string[], title: string, overlayText?: string, audioPath?: string): Promise<string> {
        if (inputFiles.length === 0) throw new Error("No input files for montage");

        const { execSync } = require('child_process');
        const inputFile = inputFiles[0];
        const outputPath = path.join(this.outputDir, `montage_${Date.now()}.mp4`);

        // Register Inputs for destruction (Scorched Earth)
        if (audioPath) streamManager.register(audioPath);
        inputFiles.forEach(f => streamManager.register(f));

        // OPTIMIZED: Reduced CRF (23 -> 28) for smaller file size without visible quality loss for social media
        let vFilters = `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fade=in:0:30,eq=saturation=1.2:contrast=1.1`;
        if (overlayText) {
            const cleanText = overlayText.replace(/[:'\\!]/g, '').replace(/[^\x00-\x7F]/g, '').trim().substring(0, 30);
            vFilters += `,drawtext=fontfile='${FONT_SAFE_PATH}':text='${cleanText}':fontcolor=white:fontsize=48:box=1:boxcolor=black@0.5:x=(w-text_w)/2:y=(h-text_h)/1.4`;
        }

        let cmd: string;
        // OPTIMIZED: Uses -crf 28 and -preset veryfast for speed/size balance
        if (audioPath && fs.existsSync(audioPath)) {
            cmd = `"${ffmpegPath}" -y -ss 5 -t 20 -i "${inputFile}" -i "${audioPath}" -filter_complex "[0:v]${vFilters}[v];[0:a][1:a]amix=inputs=2:duration=first[a]" -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 28 "${outputPath}"`;
        } else {
            cmd = `"${ffmpegPath}" -y -ss 5 -t 20 -i "${inputFile}" -vf "${vFilters}" -c:v libx264 -preset veryfast -crf 28 "${outputPath}"`;
        }

        try {
            logger.info(`🔨 Rendering Viral Short: ${title}`);
            execSync(cmd, { stdio: 'ignore' });
            return outputPath;
        } catch (e: any) {
            logger.error(`❌ Render Failed: ${e.message}`);
            // Ensure partial output is deleted on failure
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
            throw e;
        } finally {
            // Register output for eventual cleanup by the uploader
            if (fs.existsSync(outputPath)) streamManager.register(outputPath);
        }
    }

    /**
     * Creates a high-impact viral montage with professional color grading and typography.
     */
    async createApexMontage(
        inputFiles: string[],
        title: string,
        overlayText?: string,
        config: {
            aspectRatio: 'vertical' | 'horizontal';
            clipDuration: number;
            audioPath?: string;
        } = { aspectRatio: 'vertical', clipDuration: 10 }
    ): Promise<string> {
        const { execSync } = require('child_process');
        if (inputFiles.length === 0) throw new Error("No input files for montage");

        // Register raw files for future deletion
        inputFiles.forEach(f => streamManager.register(f));
        if (config.audioPath) streamManager.register(config.audioPath);

        let clipsToPrepare = inputFiles.slice(0, 5);
        if (clipsToPrepare.length === 1) {
            clipsToPrepare = [inputFiles[0], inputFiles[0], inputFiles[0], inputFiles[0]];
        }

        const tempDir = path.join(this.outputDir, `temp_${Date.now()}`);
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const preparedClips: string[] = [];
        try {
            const resolution = config.aspectRatio === 'vertical' ? '1080:1920' : '1920:1080';
            const resW = config.aspectRatio === 'vertical' ? 1080 : 1920;
            const resH = config.aspectRatio === 'vertical' ? 1920 : 1080;

            for (let i = 0; i < clipsToPrepare.length; i++) {
                const input = clipsToPrepare[i];
                const output = path.join(tempDir, `clip_${i}.ts`);
                const seekTime = i === 0 ? 0 : i * 15; // Slightly more spread out

                // --- SUPREME VISUAL FILTERS (Production-Grade) ---
                // 1. Scale & Crop to fill (High Resolution focus)
                // 2. Vibrance & Contrast (Vibrant "Social Media" look)
                // 3. Unsharp mask (High Clarity)
                // 4. Subtle Vignette (Cinematic focus)
                // 5. Subtle Zoom (Ken Burns Effect) to keep frames dynamic
                const zoomFactor = 0.0005; // Very subtle zoom per frame
                let filters = `scale=${resW}:${resH}:force_original_aspect_ratio=increase,crop=${resW}:${resH},eq=saturation=1.4:contrast=1.15:brightness=0.02,unsharp=5:5:0.8:5:5:0.0,vignette=angle=0.25,zoompan=z='min(zoom+${zoomFactor},1.5)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${resW}x${resH}`;

                if (i === 0 && overlayText) {
                    const cleanHook = overlayText.toUpperCase().replace(/[']/g, '').replace(/[^\x00-\x7F]/g, '').substring(0, 45);
                    // SUPREME TYPOGRAPHY: Fixed font path for Windows stability
                    filters += `,drawtext=fontfile='${FONT_SAFE_PATH}':text='${cleanHook}':fontcolor=yellow:fontsize=120:x=(w-text_w)/2:y=(h-text_h)/2.2:box=1:boxcolor=black@0.6:boxborderw=15:borderw=4:bordercolor=black:shadowcolor=black@0.8:shadowx=5:shadowy=5:enable='between(t,0,5)'`;
                }

                const cmd = `"${ffmpegPath}" -y -ss ${seekTime} -t ${config.clipDuration} -i "${input}" -vf "${filters}" -c:v libx264 -preset superfast -crf 26 -c:a aac -b:a 128k -f mpegts "${output}"`;
                logger.info(`🎬 Rendering Segment ${i + 1}/${clipsToPrepare.length} (Enhanced)...`);
                execSync(cmd, { stdio: 'ignore' });
                preparedClips.push(output);
            }

            const finalPath = path.join(this.outputDir, `apex_supreme_${Date.now()}.mp4`);
            const concatString = preparedClips.join('|');

            let mergeCmd: string;
            if (config.audioPath && fs.existsSync(config.audioPath)) {
                // Professional mix: Background music (1.5x) + original audio dimmed (0.1x)
                mergeCmd = `"${ffmpegPath}" -y -i "concat:${concatString}" -i "${config.audioPath}" -filter_complex "[0:a]volume=0.1[a1];[1:a]volume=1.8[a2];[a1][a2]amix=inputs=2:duration=first" -c:v copy -bsf:a aac_adtstoasc "${finalPath}"`;
            } else {
                mergeCmd = `"${ffmpegPath}" -y -i "concat:${concatString}" -c copy -bsf:a aac_adtstoasc "${finalPath}"`;
            }

            logger.info(`🔥 Merging Supreme Composition...`);
            execSync(mergeCmd, { stdio: 'ignore' });

            try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch (e) { }

            streamManager.register(finalPath); // Mark output for post-upload death
            return finalPath;
        } catch (error: any) {
            logger.error(`❌ Composition Failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Generates a text-based viral clip when no source video is found.
     */
    async createViralTextClip(text: string, duration: number = 10): Promise<string> {
        const outputPath = path.join(this.outputDir, `text_clip_${Date.now()}.mp4`);
        const cleanText = text.toUpperCase().substring(0, 50);

        const cmd = `"${ffmpegPath}" -y -f lavfi -i "color=c=black:s=1080x1920:d=${duration}" -vf "drawtext=fontfile='${FONT_SAFE_PATH}':text='${cleanText}':fontcolor=yellow:fontsize=80:x=(w-text_w)/2:y=(h-text_h)/2:box=1:boxcolor=black@0.5:boxborderw=10" -c:v libx264 -preset fast -pix_fmt yuv420p "${outputPath}"`;

        logger.info(`🎬 Generating Text-Only Viral Clip...`);
        const { execSync } = require('child_process');
        execSync(cmd, { stdio: 'ignore' });

        streamManager.register(outputPath); // Scorched Earth
        return outputPath;
    }
}
