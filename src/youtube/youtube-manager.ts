import { YouTubeAutomationPipeline } from './youtube-automation-pipeline';
import { logger } from '../utils/logger';

export class YouTubeManager {
    private pipeline: YouTubeAutomationPipeline;

    constructor() {
        this.pipeline = new YouTubeAutomationPipeline();
    }

    async runAutomationCycle(topic: string, dryRun: boolean = false) {
        logger.info(`👑 Orchestrating Pipeline via Manager: "${topic}"`);
        const config = {
            topic,
            generateVideo: true,
            uploadToYouTube: !dryRun,
            schedule: !dryRun
        };
        logger.info(`🔍 Manager DEBUG: Sending config: ${JSON.stringify(config)}`);

        try {
            const result = await this.pipeline.run(config);

            return { success: true, url: result.videoUrl, metadata: result.metadata };
        } catch (error: any) {
            logger.error('❌ Manager Orchestration Failed:', error);
            return { success: false, error };
        }
    }
}

// Singleton export
export const youtubeManager = new YouTubeManager();

