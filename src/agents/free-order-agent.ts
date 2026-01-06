import { freeAI } from '../ai/free-provider';
import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ROLES, MASTER_PROMPTS, getSystemPersona } from '../ai/master-prompts';

export interface OrderDeliverable {
    files: string[];
    message: string;
}

export class FreeOrderAgent {

    async processOrder(order: any): Promise<OrderDeliverable> {
        logger.info(`🤖 Processing with FREE AI: ${order.serviceType}`);

        switch (order.serviceType) {
            case 'logo_design':
                return await this.generateLogo(order);
            case 'blog_writing':
                return await this.writeBlogPost(order);
            case 'business_plan':
                return await this.createBusinessPlan(order);
            case 'social_media':
                return await this.createSocialContent(order);
            default:
                return await this.writeBlogPost(order); // Default fallback
        }
    }

    private async generateLogo(order: any): Promise<OrderDeliverable> {
        logger.info('Generating logo with FREE Hugging Face...');

        try {
            // Generate optimized prompt
            const imagePrompt = await freeAI.generateLogoPrompt(order.description);
            // Note: generateLogoPrompt inside freeAI already uses MASTER_PROMPTS[ROLES.VISUALS]
            // So we are good here actually. freeAI.generateLogoPrompt logic was updated in Phase 1.

            // Generate image (free!)
            const imageBase64 = await freeAI.generateImage(imagePrompt);

            // Save to file
            const filePath = path.join(__dirname, '../temp', `${order.orderId}_logo.png`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, Buffer.from(imageBase64, 'base64'));

            return {
                files: [filePath],
                message: 'Your custom AI-generated logo is ready! Created with professional AI tools.',
            };

        } catch (error) {
            logger.error('Logo generation failed:', error);
            throw error;
        }
    }

    private async writeBlogPost(order: any): Promise<OrderDeliverable> {
        logger.info('Writing blog with FREE Groq/Llama...');

        try {
            const article = await freeAI.generateBlogPost(order.description);

            const filePath = path.join(__dirname, '../temp', `${order.orderId}_article.md`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, article);

            return {
                files: [filePath],
                message: 'Your SEO-optimized article is ready! Professionally written and structured.',
            };

        } catch (error) {
            logger.error('Blog writing failed:', error);
            throw error;
        }
    }

    private async createBusinessPlan(order: any): Promise<OrderDeliverable> {
        logger.info('Creating business plan with FREE AI...');

        const prompt = MASTER_PROMPTS[ROLES.CONSULTANT].task_plan(order.description);
        // We also want to pass the System Persona, so we need to update how we call freeAI
        // freeAI.generateText(prompt, maxTokens, systemPrompt) is the new signature we added.

        try {
            const system = getSystemPersona('CONSULTANT');
            const response = await freeAI.generateText(prompt, 4000, system);

            const filePath = path.join(__dirname, '../temp', `${order.orderId}_business_plan.md`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, response.text);

            return {
                files: [filePath],
                message: 'Your investor-ready business plan is complete!',
            };

        } catch (error) {
            logger.error('Business plan failed:', error);
            throw error;
        }
    }

    private async createSocialContent(order: any): Promise<OrderDeliverable> {
        logger.info('Creating social content with FREE AI...');

        try {
            const posts = await freeAI.generateSocialContent(order.description, 30);
            const content = posts.map((post: string, i: number) => `${i + 1}. ${post}`).join('\n\n');

            const filePath = path.join(__dirname, '../temp', `${order.orderId}_social_posts.txt`);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, content);

            return {
                files: [filePath],
                message: '30 days of engaging social media content ready!',
            };

        } catch (error) {
            logger.error('Social content failed:', error);
            throw error;
        }
    }
}
