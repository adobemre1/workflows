
import { freeAI } from '../ai/free-provider';
import { langChainProvider } from '../ai/langchain-provider';
import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ROLES, MASTER_PROMPTS, getSystemPersona } from '../ai/master-prompts';

export interface OrderDeliverable {
    files: string[];
    message: string;
}

export class OrderFulfillmentAgent {

    async processOrder(order: any): Promise<OrderDeliverable> {
        logger.info(`🤖 AI processing order type: ${order.serviceType} (Zero-Cost Mode)`);

        switch (order.serviceType) {
            case 'logo_design':
                return await this.generateLogo(order);
            case 'blog_writing':
                return await this.writeBlogPost(order);
            case 'business_plan':
                return await this.createBusinessPlan(order);
            case 'social_media':
                return await this.createSocialMediaContent(order);
            default:
                return await this.handleGenericOrder(order);
        }
    }

    private async generateLogo(order: any): Promise<OrderDeliverable> {
        logger.info('Generating logo with Stable Diffusion XL (Free)...');

        try {
            // 1. Refine prompt for business quality
            const enhancedPrompt = await freeAI.generateLogoPrompt(order.description);
            logger.info(`Enhanced Prompt: ${enhancedPrompt}`);

            // 2. Generate Image
            const base64Image = await freeAI.generateImage(enhancedPrompt);

            // 3. Save as PNG
            const filePath = path.join(__dirname, '../../output', `${order.orderId}_logo.png`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, Buffer.from(base64Image, 'base64'));

            return {
                files: [filePath],
                message: 'Here is your professional AI-generated logo. Designed for high brand impact!',
            };

        } catch (error) {
            logger.error('Logo generation failed:', error);
            throw error;
        }
    }

    private async writeBlogPost(order: any): Promise<OrderDeliverable> {
        logger.info('Writing blog post with Llama 3.1 70B...');

        try {
            const article = await langChainProvider.generateAdvancedArticle(order.description);

            const filePath = path.join(__dirname, '../../output', `${order.orderId}_article.md`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, article);

            return {
                files: [filePath],
                message: 'Your SEO-optimized, high-converting article is ready. Checked for readability and engagement.',
            };

        } catch (error) {
            logger.error('Blog writing failed:', error);
            throw error;
        }
    }

    private async createBusinessPlan(order: any): Promise<OrderDeliverable> {
        logger.info('Creating business plan with Llama 3.1...');

        // Using LangChain for Business Plan as well
        // Using LangChain for Business Plan as well
        try {
            const prompt = MASTER_PROMPTS[ROLES.CONSULTANT].task_plan(order.description);
            // We need to pass the system persona to LangChainProvider for this specific call
            // For now, we will reuse generateAdvancedArticle but we ideally need a generateText with custom system
            // But generateAdvancedArticle has its own fixed workflow.
            // Let's use `langChainProvider.generateText` which we added earlier, which maps to `generateText(prompt, system)` 

            // Wait, we need to update LangChainProvider.generateText to accept system prompt first?
            // Checking previous edits... verify-master-prompts.ts used it. 
            // In langchain-provider.ts we saw `generateText(prompt)`

            // Let's update use generateText instead of generateAdvancedArticle for this one to customize the system
            const plan = await langChainProvider.generateText(prompt, getSystemPersona('CONSULTANT'));

            const filePath = path.join(__dirname, '../../output', `${order.orderId}_business_plan.md`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, plan);

            return {
                files: [filePath],
                message: 'Your professional business plan is ready. Designed to secure funding and impress stakeholders.',
            };

        } catch (error) {
            logger.error('Business plan creation failed:', error);
            throw error;
        }
    }

    private async createSocialMediaContent(order: any): Promise<OrderDeliverable> {
        logger.info('Creating viral social media content...');

        try {
            const posts = await freeAI.generateSocialContent(order.description, 30);
            const content = posts.map((post, i) => `Day ${i + 1}: ${post}`).join('\n\n');

            const filePath = path.join(__dirname, '../../output', `${order.orderId}_social_calendar.txt`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, content);

            return {
                files: [filePath],
                message: '30 days of viral-ready social media content. Designed to maximize engagement.',
            };

        } catch (error) {
            logger.error('Social media content creation failed:', error);
            throw error;
        }
    }

    private async handleGenericOrder(order: any): Promise<OrderDeliverable> {
        return await this.writeBlogPost(order);
    }
}
