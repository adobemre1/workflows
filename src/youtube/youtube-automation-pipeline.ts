// youtube-automation-pipeline.ts
// Complete end-to-end YouTube automation: Topic → SEO → Render → Upload
// Usage: npx tsx src/youtube/youtube-automation-pipeline.ts "your topic"


import { YouTubeSEOAgent } from './seo-agent';
import { UltimateUploader } from './ultimate-uploader';
import { YouTubeDownloader } from './downloader';
import { YouTubeEditor } from './editor';
import { logger } from '../utils/logger';
import * as path from 'path';
import * as fs from 'fs';


import { streamManager } from '../lib/stream-manager';

export interface PipelineConfig {
    topic: string;
    videoSourcePath?: string;
    generateVideo?: boolean;
    uploadToYouTube?: boolean;
    pinnedComment?: string;
    schedule?: boolean;
}

export class YouTubeAutomationPipeline {
    private seoAgent: YouTubeSEOAgent;
    private uploader: UltimateUploader;
    private downloader: YouTubeDownloader;
    private editor: YouTubeEditor;

    constructor() {
        this.seoAgent = new YouTubeSEOAgent();
        this.uploader = new UltimateUploader();
        this.downloader = new YouTubeDownloader();
        this.editor = new YouTubeEditor();
    }

    /**
     * Complete pipeline: Topic → SEO Research → Content Find → Montage → Upload
     */
    async run(config: PipelineConfig): Promise<{ videoUrl: string; metadata: any }> {
        logger.info(`\n🚀 YOUTUBE AUTOMATION PIPELINE STARTED (PRODUCTION MODE) 🚀`);
        logger.info(`🔍 Pipeline DEBUG: Received config: ${JSON.stringify(config)}`);
        logger.info(`📝 Topic: "${config.topic}"\n`);

        try {
            // ✅ STEP 1: SEO Research & Metadata Generation
            logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            logger.info(`📊 STEP 1: SEO RESEARCH & METADATA GENERATION`);
            logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

            const metadata = await this.seoAgent.generateViralPackage(config.topic);

            logger.info(`✅ Metadata Generated (Score: ${metadata.score}/100)`);

            // --- SUPREME INTELLIGENCE GATE ---
            if (metadata.score < 85) {
                logger.warn(`⚠️ SEO Score ${metadata.score} is below the Supreme Threshold (85).`);
                logger.warn(`🔄 Aborting pipeline to prevent low-performance content.`);
                throw new Error(`SEO Intelligence Gate: Score ${metadata.score} too low for production.`);
            }

            logger.info(`   📌 Title: ${metadata.title}`);
            logger.info(`   🏷️  Tags: ${metadata.tags.slice(0, 5).join(', ')}...`);
            logger.info(`   📣 CTA: ${metadata.cta}\n`);

            // ✅ STEP 2: Video Preparation
            logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            logger.info(`🎬 STEP 2: VIDEO PREPARATION (Apex Montage)`);
            logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

            let videoPath: string;

            if (config.videoSourcePath && fs.existsSync(config.videoSourcePath)) {
                videoPath = config.videoSourcePath;
                logger.info(`✅ Using existing video: ${videoPath}\n`);
            } else if (config.generateVideo) {
                logger.info(`🎨 Video generation requested (Strategy: CC Repurposing)...`);
                videoPath = await this.generateApexVideo(config.topic, metadata.title, (metadata as any).hookText || config.topic);
                logger.info(`✅ Video ready: ${videoPath}\n`);
            } else {
                throw new Error('❌ No video source provided and generateVideo=false');
            }

            // ✅ STEP 3: YouTube Upload
            if (config.uploadToYouTube) {
                logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
                logger.info(`📤 STEP 3: YOUTUBE UPLOAD (ULTIMATE MODE)`);
                logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

                const scheduledDate = config.schedule ? new Date(Date.now() + 24 * 60 * 60 * 1000) : undefined; // +24h for now

                const videoUrl = await this.uploader.upload(videoPath, {
                    title: metadata.title,
                    description: metadata.description,
                    tags: metadata.tags,
                    pinnedComment: config.pinnedComment || metadata.cta,
                    scheduleDate: scheduledDate
                });

                logger.info(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
                logger.info(`🎉 PIPELINE COMPLETE! 🎉`);
                logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
                logger.info(`🔗 Video URL: ${videoUrl}`);
                logger.info(`📊 Title: ${metadata.title}`);
                logger.info(`🏷️  Tags: ${metadata.tags.length} tags`);
                logger.info(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

                return { videoUrl, metadata };
            } else {
                logger.info(`\n✅ Pipeline complete (upload skipped)`);
                logger.info(`📁 Video ready at: ${videoPath}\n`);
                return { videoUrl: 'upload_skipped', metadata };
            }


        } catch (error) {
            logger.error(`\n❌ PIPELINE FAILED:`, error);
            throw error;
        } finally {
            // --- V9 SCORCHED EARTH PROTOCOL ---
            logger.info(`\n♻️ EXECUTING V9 ZERO WASTE PROTOCOL...`);
            await streamManager.purgeAll();
            // Maintenance script is now run by the system, not individually here to avoid overlap, 
            // but streamManager handles the critical immediate file deletions.
        }
    }

    /**
     * Generate video using Real Production Workflow (Download -> Edit -> Fallback)
     */
    private async generateApexVideo(topic: string, title: string, hookText: string): Promise<string> {
        logger.info(`📡 Scouting Creative Commons content for: "${topic}"...`);

        try {
            // 1. Find Content
            const rawFiles = await this.downloader.searchAndDownload(topic, 3);

            if (rawFiles.length > 0) {
                // 2. Create Montage
                logger.info(`✂️ Creating Apex Montage with hook: "${hookText}"...`);
                return await this.editor.createApexMontage(rawFiles, topic, hookText, {
                    aspectRatio: 'vertical',
                    clipDuration: 12 // Slightly longer for better retention
                });
            } else {
                logger.warn("⚠️ No source content found. Falling back to High-Impact Text Clip.");
                return await this.editor.createViralTextClip(hookText, 15);
            }
        } catch (error) {
            logger.error("❌ Content scout failed, using Emergency Text Clip fallback.");
            return await this.editor.createViralTextClip(hookText, 15);
        }
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CLI INTERFACE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 YOUTUBE AUTOMATION PIPELINE (V9 ZERO WASTE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Usage:
  npx tsx src/youtube/youtube-automation-pipeline.ts "your topic" [options]

Options:
  --video=path/to/video.mp4   Use existing video file
  --generate                   Generate video automatically (requires FFmpeg)
  --upload                     Upload to YouTube (requires login)
  --schedule                   Schedule for prime time window (Native Scheduler)
  --comment="First comment"    Add pinned comment

Examples:
  # SEO research only
  npx tsx src/youtube/youtube-automation-pipeline.ts "AI tools 2025"
  
  # With existing video + upload
  npx tsx src/youtube/youtube-automation-pipeline.ts "AI tools 2025" --video=./output/demo.mp4 --upload
  
  # Full auto (research + render + upload)
  npx tsx src/youtube/youtube-automation-pipeline.ts "AI tools 2025" --generate --upload

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
        process.exit(1);
    }

    const topic = args[0];
    const videoArg = args.find(a => a.startsWith('--video='));
    const shouldGenerate = args.includes('--generate');
    const shouldUpload = args.includes('--upload');
    const commentArg = args.find(a => a.startsWith('--comment='));

    const config: PipelineConfig = {
        topic,
        videoSourcePath: videoArg ? videoArg.split('=')[1] : undefined,
        generateVideo: shouldGenerate,
        uploadToYouTube: shouldUpload,
        schedule: args.includes('--schedule'),
        pinnedComment: commentArg ? commentArg.split('=')[1] : undefined,
    };

    const pipeline = new YouTubeAutomationPipeline();
    await pipeline.run(config);
}

// Run if called directly
if (require.main === module) {
    main().catch(error => {
        logger.error('Fatal error:', error);
        process.exit(1);
    });
}

