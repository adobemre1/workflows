import { YouTubeDownloader } from './downloader';
import { YouTubeEditor } from './editor';
import { RobustYouTubeUploader } from './robust-uploader';
import { YouTubeSEOAgent } from './seo-agent';
import { ShortsConverter } from './shorts-converter';
import { YouTubeSocialBooster } from './social-booster';
import { logger } from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';

export class YouTubeManager {
    private downloader: YouTubeDownloader;
    private editor: YouTubeEditor;
    private uploader: RobustYouTubeUploader;
    private seo: YouTubeSEOAgent;
    private converter: ShortsConverter;
    private booster: YouTubeSocialBooster;

    constructor() {
        this.downloader = new YouTubeDownloader();
        this.editor = new YouTubeEditor();
        this.uploader = new RobustYouTubeUploader();
        this.seo = new YouTubeSEOAgent();
        this.converter = new ShortsConverter();
        this.booster = new YouTubeSocialBooster();
    }

    /**
     * Runs the SUPREME Apex Viral Cycle: Trend -> Multiclip -> Hook -> Vertical -> SEO Upload -> Social Boost
     */
    async runAutomationCycle(topic: string) {
        logger.info(`👑 Starting SUPREME YouTube Evolution for: "${topic}"`);

        try {
            // 1. Viral SEO Research
            logger.info('🔍 Step 1: Apex SEO Research...');
            const seoPackage = await this.seo.generateViralPackage(topic);

            // 2. FIND Content (Multi-source)
            const searchQuery = seoPackage.keywords[0] + " creative commons";
            logger.info(`📡 Step 2: Scout Multi-Source content: "${searchQuery}"...`);
            const rawFiles = await this.downloader.searchAndDownload(searchQuery, 3);
            if (rawFiles.length === 0) throw new Error("No content found.");

            // 3. SUPREME MONTAGE (Multi-clip + Viral Hook)
            logger.info('✂️  Step 3: Creating Supreme Montage with Viral Hook...');
            const hookText = seoPackage.title.split('!')[0];
            const compilationPath = await this.editor.createApexMontage(rawFiles, topic, hookText);

            // 4. VERTICAL CONVERSION (Shorts Optimization)
            logger.info('📱 Step 4: Optimizing for YouTube Shorts (9:16)...');
            const finalShortsPath = await this.converter.convertToVertical(compilationPath);

            // 5. SUPREME UPLOAD (With Pinned Comment)
            logger.info('🚀 Step 5: Preparing Clean Environment for Supreme Upload...');
            try {
                const { execSync } = require('child_process');
                execSync('taskkill /F /IM chrome.exe /T', { stdio: 'ignore' });
            } catch (e) { }

            logger.info('⏳ Cooling down for 10s...');
            await new Promise(r => setTimeout(r, 10000));

            const pinnedComment = `🔥 Do you agree with this? Let me know in the comments! 👇\n\n#${seoPackage.tags[0]} #viral #shorts`;

            const videoUrl = await this.uploader.uploadVideo(
                finalShortsPath,
                seoPackage.title,
                seoPackage.description,
                seoPackage.tags,
                pinnedComment
            );

            // 6. SUPREME SOCIAL BOOST (Algo Kickstart)
            logger.info('📢 Step 6: Triggering Social Boost (Initial Velocity)...');
            await this.booster.boostVideo(videoUrl, seoPackage.title);

            logger.info(`🏆 SUPREME CYCLE COMPLETE! Video live and boosted: ${videoUrl}`);
            return { success: true, url: videoUrl, metadata: seoPackage };

        } catch (error: any) {
            logger.error('❌ Supreme Automation Cycle Failed:', error);
            if (error.stack) logger.error(error.stack);
            return { success: false, error };
        }
    }
}

// Singleton export
export const youtubeManager = new YouTubeManager();

