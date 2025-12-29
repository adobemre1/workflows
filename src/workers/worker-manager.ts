import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { FiverrBot } from '../bots/fiverr-bot';
import { OrderFulfillmentAgent } from '../agents/order-agent';
import { logger } from '../utils/logger';

export class WorkerManager {
    private workers: Worker[] = [];

    constructor(private redis: Redis) { }

    async start(): Promise<void> {
        logger.info('Starting workers...');

        // Fiverr order worker
        const fiverrWorker = new Worker(
            'fiverr-orders',
            async (job) => {
                if (job.name === 'check-orders') {
                    return await this.checkFiverrOrders();
                } else if (job.name === 'process-order') {
                    return await this.processFiverrOrder(job.data);
                }
            },
            { connection: this.redis }
        );

        this.workers.push(fiverrWorker);

        // Content publishing worker
        const contentWorker = new Worker(
            'content-publishing',
            async (job) => {
                logger.info(`Processing content job: ${job.name}`);
                // Will implement content publishing later
            },
            { connection: this.redis }
        );

        this.workers.push(contentWorker);

        // Health check worker
        const healthWorker = new Worker(
            'health-checks',
            async (job) => {
                logger.debug('Running health check...');
                // Basic health check
                return { status: 'healthy', timestamp: Date.now() };
            },
            { connection: this.redis }
        );

        this.workers.push(healthWorker);

        logger.info(`✅ ${this.workers.length} workers started`);
    }

    private async checkFiverrOrders(): Promise<void> {
        const bot = new FiverrBot(
            process.env.FIVERR_EMAIL!,
            process.env.FIVERR_PASSWORD!
        );

        try {
            await bot.initialize();
            const orders = await bot.checkNewOrders();

            if (orders.length > 0) {
                logger.info(`📦 Found ${orders.length} new orders!`);

                // Add each order to processing queue
                const queue = this.workers[0].queue;
                for (const order of orders) {
                    await queue.add('process-order', order);
                }
            }

        } catch (error) {
            logger.error('Error checking Fiverr orders:', error);
        } finally {
            await bot.close();
        }
    }

    private async processFiverrOrder(orderData: any): Promise<void> {
        logger.info(`🔧 Processing order: ${orderData.orderId}`);

        const bot = new FiverrBot(
            process.env.FIVERR_EMAIL!,
            process.env.FIVERR_PASSWORD!
        );

        try {
            await bot.initialize();

            // Step 1: Send acknowledgment
            await bot.sendMessage(
                orderData.buyerId,
                `Thank you for your order! I'm starting work on your ${orderData.serviceType} right away. Expected delivery within 24 hours.`
            );

            // Step 2: Process with AI
            const agent = new OrderFulfillmentAgent();
            const deliverable = await agent.processOrder(orderData);

            // Step 3: Deliver
            await bot.deliverOrder(orderData.orderId, deliverable.files);

            logger.info(`✅ Order ${orderData.orderId} completed and delivered`);

        } catch (error) {
            logger.error(`Failed to process order ${orderData.orderId}:`, error);
            throw error;
        } finally {
            await bot.close();
        }
    }

    async stop(): Promise<void> {
        for (const worker of this.workers) {
            await worker.close();
        }
        logger.info('All workers stopped');
    }
}
