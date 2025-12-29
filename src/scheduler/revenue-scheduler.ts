import cron from 'node-cron';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { logger } from '../utils/logger';

export class RevenueScheduler {
    private queues: Map<string, Queue>;
    private tasks: cron.ScheduledTask[] = [];

    constructor(private redis: Redis) {
        this.queues = new Map();
        this.initializeQueues();
    }

    private initializeQueues(): void {
        const queueNames = [
            'fiverr-orders',
            'upwork-jobs',
            'content-publishing',
            'affiliate-tasks',
            'health-checks',
        ];

        queueNames.forEach(name => {
            this.queues.set(name, new Queue(name, { connection: this.redis }));
        });
    }

    async start(): Promise<void> {
        logger.info('Starting scheduler...');

        // Check Fiverr orders every 5 minutes
        this.tasks.push(
            cron.schedule('*/5 * * * *', async () => {
                logger.debug('Checking Fiverr orders...');
                await this.queues.get('fiverr-orders')!.add('check-orders', {
                    timestamp: Date.now(),
                });
            })
        );

        // Check Upwork jobs every 30 minutes
        this.tasks.push(
            cron.schedule('*/30 * * * *', async () => {
                logger.debug('Checking Upwork jobs...');
                await this.queues.get('upwork-jobs')!.add('check-jobs', {
                    timestamp: Date.now(),
                });
            })
        );

        // Publish Medium article daily at 9 AM
        this.tasks.push(
            cron.schedule('0 9 * * *', async () => {
                logger.info('Publishing Medium article...');
                await this.queues.get('content-publishing')!.add('publish-medium', {
                    platform: 'medium',
                    timestamp: Date.now(),
                });
            })
        );

        // Upload YouTube Short every 4 hours
        this.tasks.push(
            cron.schedule('0 */4 * * *', async () => {
                logger.info('Uploading YouTube Short...');
                await this.queues.get('content-publishing')!.add('publish-youtube', {
                    platform: 'youtube',
                    type: 'short',
                    timestamp: Date.now(),
                });
            })
        );

        // Health check every minute
        this.tasks.push(
            cron.schedule('* * * * *', async () => {
                await this.queues.get('health-checks')!.add('system-health', {
                    timestamp: Date.now(),
                });
            })
        );

        logger.info(`✅ ${this.tasks.length} scheduled tasks started`);
    }

    async stop(): Promise<void> {
        this.tasks.forEach(task => task.stop());

        for (const queue of this.queues.values()) {
            await queue.close();
        }

        logger.info('Scheduler stopped');
    }
}
