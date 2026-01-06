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

        try {
            // Use FREE AI (Social Mogul) to write the post
            const socialPosts = await import('../ai/free-provider').then(m => m.freeAI.generateSocialContent(title, 1));
            const aiPost = socialPosts[0] || `🔥 NEW VIRAL SHORT!\n${title}`;

            const message = `${aiPost}\n\n📺 Watch: ${videoUrl}\n#supreme #viral`;

            await this.notifier.sendCustomMessage(message);
            logger.info('✅ SUPREME BOOST COMPLETE: Broadcast sent.');
        } catch (error) {
            logger.error('❌ Supreme Boost Failed:', error);
        }
    }
}
