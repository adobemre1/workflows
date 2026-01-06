
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { logger } from '../utils/logger';
import fetch from 'node-fetch';

const execAsync = promisify(exec);

export class YouTubeDownloader {
    private binPath: string;
    private outputDir: string;

    constructor() {
        this.binPath = path.join(__dirname, '../../bin/yt-dlp.exe');
        this.outputDir = path.join(__dirname, '../../output/youtube/raw');
        this.ensureDirectories();
    }

    private ensureDirectories() {
        if (!fs.existsSync(path.dirname(this.binPath))) {
            fs.mkdirSync(path.dirname(this.binPath), { recursive: true });
        }
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Checks if yt-dlp exists, downloads if not.
     */
    async ensureBinary(): Promise<void> {
        if (fs.existsSync(this.binPath)) {
            return;
        }

        logger.info('⬇️  Downloading yt-dlp.exe (One-time setup)...');
        const url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';

        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to download yt-dlp: ${response.statusText}`);

        const fileStream = fs.createWriteStream(this.binPath);
        await new Promise((resolve, reject) => {
            response.body.pipe(fileStream);
            response.body.on('error', reject);
            fileStream.on('finish', () => resolve(undefined));
        });

        logger.info('✅ yt-dlp downloaded successfully.');
    }

    /**
     * Analyzes search results to find the best viral candidate.
     */
    async analyzeAndPick(query: string, limit: number = 5, maxDuration: number = 600): Promise<any> {
        await this.ensureBinary();
        logger.info(`🔎 Analyzing top ${limit} videos for: "${query}" (Max: ${maxDuration}s)...`);

        // Search and dump JSON to analyze stats (views, duration, title)
        // Optimized: Removing "creative commons" from text query to avoid literal mismatches; filtering by license via flags if available.
        const cmd = `"${this.binPath}" --dump-json "ytsearch${limit}:${query}" --no-playlist --match-filter "duration < ${maxDuration} & license?='Creative Commons'"`;

        try {
            const { stdout } = await execAsync(cmd);
            const videos = stdout.trim().split('\n').filter(line => line).map(line => JSON.parse(line));

            if (videos.length === 0) return null;

            // Sort by views (Viral potential)
            videos.sort((a: any, b: any) => (b.view_count || 0) - (a.view_count || 0));

            const best = videos[0];
            logger.info(`✨ Best Candidate Found: "${best.title}" (${best.view_count} views)`);
            return best;

        } catch (error) {
            logger.error('❌ Analysis failed:', error);
            return null;
        }
    }

    /**
     * Downloads a specific video by URL.
     */
    async downloadVideo(url: string): Promise<string> {
        const outputTemplate = path.join(this.outputDir, '%(id)s.%(ext)s');
        // Restrict filenames to ascii to avoid ffmpeg issues
        const cmd = `"${this.binPath}" -f "best[ext=mp4]/best" -o "${outputTemplate}" --restrict-filenames "${url}"`;

        logger.info(`⬇️  Downloading: ${url}`);
        await execAsync(cmd);

        // Find the file (yt-dlp might change extension, so we scan)
        // Note: We use sorting to get the newest file just in case
        const files = fs.readdirSync(this.outputDir)
            .filter(f => !f.includes('.part') && !f.includes('.ytdl') && (f.endsWith('.mp4') || f.endsWith('.webm') || f.endsWith('.mkv'))) // Support more formats, strict exclude partials
            .map(f => path.join(this.outputDir, f))
            .sort((a, b) => fs.statSync(b).mtime.getTime() - fs.statSync(a).mtime.getTime());

        return files[0];
    }

    /**
     * Searches for valid Creative Commons videos and downloads the best match.
     */
    async searchAndDownload(query: string, limit: number = 1, maxDuration: number = 600): Promise<string[]> {
        // Reuse new logic
        const best = await this.analyzeAndPick(query, limit, maxDuration);
        if (!best) {
            // Fallback to direct search if analysis fails to find anything with strict filters
            logger.warn("⚠️ Analysis yielded no results. Trying direct download legacy mode...");
            // Just try downloading the first hit directly without strict filters
            const cmd = `"${this.binPath}" -f "best[ext=mp4]/best" -o "${path.join(this.outputDir, '%(id)s.%(ext)s')}" --restrict-filenames "ytsearch1:${query}, creative commons"`;
            await execAsync(cmd);
            const files = fs.readdirSync(this.outputDir)
                .filter(f => !f.includes('.part') && !f.includes('.ytdl') && (f.endsWith('.mp4') || f.endsWith('.webm') || f.endsWith('.mkv')))
                .map(f => path.join(this.outputDir, f))
                .sort((a, b) => fs.statSync(b).mtime.getTime() - fs.statSync(a).mtime.getTime());
            if (files.length === 0) return [];
            return [files[0]];
        }

        const file = await this.downloadVideo(best.webpage_url);
        return [file];
    }
}
