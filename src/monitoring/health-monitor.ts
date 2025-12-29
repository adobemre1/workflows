import { Pool } from 'pg';
import Redis from 'ioredis';
import { logger } from '../utils/logger';

export class HealthMonitor {
    private interval: NodeJS.Timeout | null = null;

    constructor(
        private db: Pool,
        private redis: Redis
    ) { }

    async start(): Promise<void> {
        logger.info('Starting health monitor...');

        // Check health every 60 seconds
        this.interval = setInterval(async () => {
            await this.checkSystemHealth();
        }, 60000);
    }

    async stop(): Promise<void> {
        if (this.interval) {
            clearInterval(this.interval);
        }
        logger.info('Health monitor stopped');
    }

    private async checkSystemHealth(): Promise<void> {
        const health = {
            database: false,
            redis: false,
            timestamp: new Date(),
        };

        // Check database
        try {
            await this.db.query('SELECT 1');
            health.database = true;
        } catch (error) {
            logger.error('❌ Database health check failed:', error);
        }

        // Check Redis
        try {
            await this.redis.ping();
            health.redis = true;
        } catch (error) {
            logger.error('❌ Redis health check failed:', error);
        }

        // Log status
        if (health.database && health.redis) {
            logger.debug('✅ System health check passed');
        } else {
            logger.warn('⚠️ System health issues detected', health);
        }
    }
}
