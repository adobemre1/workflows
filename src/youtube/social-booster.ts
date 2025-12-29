import { NotificationManager } from '../notifications';
import { logger } from '../utils/logger';

export class YouTubeSocialBooster {
    private notifier: NotificationManager;

    constructor() {
        this.notifier = new NotificationManager();
    }

    /**
     * Broadcasts the new video across Telegram and WhatsApp to trigger algorithm velocity.
     */
    async boostVideo(videoUrl: string, title: string) {
        logger.info(`🚀 SUPREME BOOST STARTED: Sharing "${title}" to social channels...`);

        const message = `🔥 NEW SUPREME VIRAL SHORT! 🔥\n\nTitle: ${title}\nWatch now: ${videoUrl}\n\n#trending #shorts #viral`;

        try {
            await this.notifier.sendCustomMessage(message);
            logger.info('✅ SUPREME BOOST COMPLETE: Broadcast sent.');
        } catch (error) {
            logger.error('❌ Supreme Boost Failed:', error);
        }
    }
}
