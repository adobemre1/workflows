import dotenv from 'dotenv';
import { RevenueEngine } from './core/revenue-engine';
import { logger } from './utils/logger';

import { startServer } from './server/api';

dotenv.config();

async function main() {
    try {
        logger.info('🚀 Starting eCy Revenue Engine...');

        // RevenueEngine now handles starting the API server internally

        const engine = new RevenueEngine();
        await engine.initialize();
        await engine.start();

        logger.info('✅ Revenue Engine is running!');
        logger.info('📊 Dashboard: http://localhost:3001');

        // Graceful shutdown
        process.on('SIGTERM', async () => {
            logger.info('SIGTERM received, shutting down gracefully...');
            await engine.stop();
            process.exit(0);
        });

        process.on('SIGINT', async () => {
            logger.info('SIGINT received, shutting down gracefully...');
            await engine.stop();
            process.exit(0);
        });

    } catch (error) {
        logger.error('Failed to start Revenue Engine:', error);
        process.exit(1);
    }
}

main();
