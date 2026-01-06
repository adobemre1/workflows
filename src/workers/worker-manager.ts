import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { FiverrBot } from '../bots/fiverr-bot';
import { UpworkBot } from '../bots/upwork-bot';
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

        // Upwork job worker
        const upworkWorker = new Worker(
            'upwork-jobs',
            async (job) => {
                if (job.name === 'check-jobs') {
                    return await this.checkUpworkJobs();
                } else if (job.name === 'apply-job') {
                    return await this.processUpworkJob(job.data);
                }
            },
            { connection: this.redis }
        );

        this.workers.push(upworkWorker);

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
                const queue = (this.workers[0] as any).queue;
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


    private async checkUpworkJobs(): Promise<void> {
        const bot = new UpworkBot(
            process.env.UPWORK_EMAIL!,
            process.env.UPWORK_PASSWORD!
        );

        try {
            await bot.initialize();
            // Search for "typescript" jobs by default, or configurable
            const jobs = await bot.checkNewJobs('typescript automation');

            if (jobs.length > 0) {
                logger.info(`💼 Found ${jobs.length} potential Upwork jobs!`);

                // Rate limit application to top 3 to avoid spam
                const topJobs = jobs.slice(0, 3);
                const queue = (this.workers.find(w => w.name === 'upwork-jobs') as any).queue;

                for (const job of topJobs) {
                    await queue.add('apply-job', job);
                }
            }
        } catch (error) {
            logger.error('Error checking Upwork jobs:', error);
        } finally {
            await bot.close();
        }
    }

    private async processUpworkJob(job: any): Promise<void> {
        logger.info(`✍️ Processing Upwork Application: ${job.title}`);

        const bot = new UpworkBot(
            process.env.UPWORK_EMAIL!,
            process.env.UPWORK_PASSWORD!
        );

        try {
            await bot.initialize();

            // Generate Proposal using AI (reuse OrderFulfillmentAgent logic or ad-hoc)
            const proposal = `Hi there! I detected your job post about "${job.title}".\n\nI specialize in TypeScript and Automation. I can complete this within ${job.budget || 'budget'}.\n\n(AI Auto-Application)`;

            await bot.sendProposal(job, proposal);
            logger.info(`✅ Applied to job: ${job.jobId}`);

        } catch (error) {
            logger.error(`Failed to apply to job ${job.jobId}:`, error);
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
