import { youtubeManager } from './youtube-manager';
import { YouTubeDownloader } from './downloader';
import { YouTubeSEOAgent } from './seo-agent';
import { YouTubeEditor } from './editor';
import { RobustYouTubeUploader } from './robust-uploader';
import { YouTubeScheduler } from './strategy-hub';
import { VoiceoverGenerator } from './voiceover-generator';
import { SupremeArchiver } from './archiver';
import { MissionTracker } from '../analytics/mission-tracker';
import { SQLiteDatabase } from '../database/sqlite';
import { logger } from '../utils/logger';

export class YouTubeCalibrator {
    private downloader: YouTubeDownloader;
    private seo: YouTubeSEOAgent;
    private editor: YouTubeEditor;
    private uploader: RobustYouTubeUploader;
    private tracker: MissionTracker;
    private voiceover: VoiceoverGenerator;
    private archiver: SupremeArchiver;

    constructor() {
        const db = new SQLiteDatabase(); // Default path ./revenue.db
        this.downloader = new YouTubeDownloader();
        this.seo = new YouTubeSEOAgent();
        this.editor = new YouTubeEditor();
        this.uploader = new RobustYouTubeUploader();
        this.tracker = new MissionTracker(db);
        this.voiceover = new VoiceoverGenerator();
        this.archiver = new SupremeArchiver();
    }

    /**
     * Calibrate and run automation for 1m, 3m, or 10m tasks.
     */
    async calibrateAndRun(topic: string, durationType: '1m' | '3m' | '10m', existingMissionId?: number, scheduledAt?: Date) {
        logger.info(`🎯 Calibrating YouTube Mission: ${durationType} for theme "${topic}"...`);

        const durationSeconds = durationType === '1m' ? 60 : (durationType === '3m' ? 180 : 600);
        const aspectRatio = durationType === '1m' ? 'vertical' : 'horizontal';
        // For 1m we want 1 clip, for 3m/10m we want more clips for a montage
        const clipCount = durationType === '1m' ? 1 : 10;
        const clipDuration = durationType === '1m' ? 58 : Math.floor(durationSeconds / clipCount);

        let missionId = existingMissionId;

        try {
            if (!missionId) {
                missionId = await this.tracker.createMission({
                    type: durationType,
                    topic,
                    status: 'analyzing',
                    progress: 10
                });
            } else {
                await this.tracker.updateMission(missionId, { status: 'analyzing', progress: 10 });
            }

            // 1. Advanced SEO
            logger.info('📊 STEP 1: SEO Deep Analysis...');
            const seo = await this.seo.generateViralPackage(`${topic} ${durationType} video`);
            await this.tracker.updateMission(missionId, { status: 'downloading', progress: 30 });

            // 2. Strategic Search (Download 1-5 videos based on duration)
            logger.info(`📡 STEP 2: Scanning YouTube for ${durationType} candidates...`);
            const searchLimit = durationType === '1m' ? 2 : 5;
            const sourceFiles = await this.downloader.searchAndDownload(topic, searchLimit, durationSeconds + 120);

            if (sourceFiles.length === 0) throw new Error("No candidates found for this duration.");
            await this.tracker.updateMission(missionId, { status: 'editing', progress: 50 });

            // 3. AI Voiceover Generation
            logger.info('🗣️  STEP 3: Generating AI Voiceover narrative...');
            const voiceoverPath = await this.voiceover.generate(seo.voiceoverScript);

            // 4. Precision Editing (WITH VOICEOVER)
            logger.info(`✂️  STEP 4: Precision Editing (${aspectRatio}, Total: ${durationSeconds}s)...`);
            const hook = seo.title.split(':')[0] || seo.title;
            const finalVideo = await this.editor.createApexMontage(sourceFiles, topic, hook, {
                aspectRatio,
                clipDuration,
                audioPath: voiceoverPath
            });
            await this.tracker.updateMission(missionId, { status: 'publishing', progress: 80 });

            // 5. Elite Upload
            logger.info('🚀 STEP 5: Elite Multi-Step Upload...');
            const url = await this.uploader.uploadVideo(
                finalVideo,
                seo.title,
                seo.description,
                seo.tags,
                seo.cta,
                scheduledAt
            );

            await this.tracker.updateMission(missionId, { status: 'completed', progress: 100, video_url: url });

            // 6. Supreme Archival (Desktop Deployment)
            logger.info('📂 STEP 6: Accounting & Desktop Archival...');
            await this.archiver.archive(finalVideo, durationType, topic, {
                youtube_url: url,
                seo_package: seo
            });

            logger.info(`✨ CALIBRATION COMPLETE: ${durationType} Mission Live -> ${url}`);
            return { success: true, url };

        } catch (error: any) {
            if (missionId) {
                await this.tracker.updateMission(missionId, { status: 'failed', error_message: error.message });
            }
            logger.error(`❌ Calibration Failed for ${durationType}:`, error);
            return { success: false, error };
        }
    }

    async runFullSpectrum(topic: string, options: { scheduled?: boolean } = { scheduled: false }) {
        logger.info(`🌌 STARTING FULL SPECTRUM CALIBRATION: ${topic}`);

        const results = [];
        const types: ('1m' | '3m' | '10m')[] = ['1m', '3m', '10m'];

        for (const type of types) {
            let missionId: number | undefined;
            let targetSchedule: Date | undefined;

            if (options.scheduled) {
                const delay = YouTubeScheduler.getDelayUntilNextWindow(type);
                targetSchedule = new Date(Date.now() + delay);

                // NICHE ENFORCEMENT: Derive related topics for shorts/highlights
                let currentTopic = topic;
                if (type === '1m') currentTopic = `Must-Know: ${topic} (Viral Hook)`;
                if (type === '3m') currentTopic = `Exploring ${topic}: Deep Dive Highlights`;

                // Log as scheduled immediately
                missionId = await this.tracker.createMission({
                    type,
                    topic: currentTopic,
                    status: 'scheduled',
                    progress: 5,
                    scheduled_at: targetSchedule.toISOString()
                });

                logger.info(`📅 Mission Scheduled: ${type} at ${targetSchedule.toLocaleString()}. Topic: ${currentTopic}`);

                const res = await this.calibrateAndRun(currentTopic, type, missionId, targetSchedule);
                results.push({ type, ...res });
            } else {
                const res = await this.calibrateAndRun(topic, type, missionId, targetSchedule);
                results.push({ type, ...res });
            }

            // Wait 5 minutes between uploads to avoid spam flags if not scheduled (batch mode)
            if (!options.scheduled && type !== '10m') {
                logger.info('⏳ Batch Mode: Cooling down for 5 minutes before next mission...');
                await new Promise(r => setTimeout(r, 60000 * 5));
            }
        }

        return results;
    }
}

// Entry point for CLI
if (require.main === module) {
    const topic = process.argv[2] || "Life Pro Hacks 2025";
    const isScheduled = process.argv.includes('--scheduled');
    const calibrator = new YouTubeCalibrator();
    calibrator.runFullSpectrum(topic, { scheduled: isScheduled }).catch(e => logger.error("Fatal spectrum failure", e));
}
