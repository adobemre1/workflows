import { logger } from '../utils/logger';
import { InstagramClient } from './instagram-client';
import { TwitterClient } from './twitter-client';

export interface SocialPost {
    text: string;
    mediaPaths?: string[];
    platform: 'twitter' | 'instagram' | 'all';
}

export class SocialDispatcher {
    private instagram = new InstagramClient();
    private twitter = new TwitterClient();

    async dispatch(post: SocialPost) {
        logger.info(`🌐 Dispatching Supreme Post to: ${post.platform.toUpperCase()}`);

        const platforms = post.platform === 'all' ? ['twitter', 'instagram'] : [post.platform];

        for (const p of platforms) {
            try {
                if (p === 'twitter') await this.twitter.post(post.text, post.mediaPaths);
                if (p === 'instagram') await this.instagram.post(post.text, post.mediaPaths);
            } catch (error) {
                logger.error(`❌ Dispatch to ${p} failed:`, error);
            }
        }
    }
}

export const socialDispatcher = new SocialDispatcher();
