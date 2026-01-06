
import Groq from 'groq-sdk';
import { HfInference } from '@huggingface/inference';
import { logger } from '../utils/logger';
import dotenv from 'dotenv';
import axios from 'axios';
import { ROLES, MASTER_PROMPTS, getSystemPersona } from './master-prompts';

// Load environment variables immediately
dotenv.config();

interface AIResponse {
    text: string;
    model: string;
    provider: string;
}

export class FreeAIProvider {
    private groq: Groq | null = null;
    private hf: HfInference | null = null;
    private provider: string;

    constructor() {
        this.provider = process.env.AI_PROVIDER || 'groq';
        this.initialize();
    }

    private initialize(): void {
        // Groq API (ücretsiz ve süper hızlı!)
        if (process.env.GROQ_API_KEY) {
            this.groq = new Groq({
                apiKey: process.env.GROQ_API_KEY
            });
            logger.info('✅ Groq AI initialized (FREE)');
        }

        // Hugging Face (tamamen ücretsiz)
        if (process.env.HUGGINGFACE_TOKEN) {
            this.hf = new HfInference(process.env.HUGGINGFACE_TOKEN);
            logger.info('✅ Hugging Face initialized (FREE)');
        }
    }

    async generateText(prompt: string, maxTokens: number = 1000, systemPrompt?: string): Promise<AIResponse> {
        // Try Groq first (fastest and best)
        if (this.groq) {
            try {
                const messages: any[] = [{ role: 'user', content: prompt }];
                if (systemPrompt) {
                    messages.unshift({ role: 'system', content: systemPrompt });
                }

                const response = await this.groq.chat.completions.create({
                    model: 'llama-3.3-70b-versatile', // Free, super fast!
                    messages: messages,
                    max_tokens: maxTokens,
                    temperature: 0.7,
                });

                return {
                    text: response.choices[0].message.content || '',
                    model: 'llama-3.1-70b',
                    provider: 'groq'
                };
            } catch (error) {
                logger.warn('Groq failed, trying Hugging Face...', error);
            }
        }

        // Fallback to Hugging Face
        if (this.hf) {
            try {
                const finalPrompt = systemPrompt ? `System: ${systemPrompt}\nUser: ${prompt}` : prompt;
                const response = await this.hf.textGeneration({
                    model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
                    inputs: finalPrompt,
                    parameters: {
                        max_new_tokens: maxTokens,
                        temperature: 0.7,
                    }
                });

                return {
                    text: response.generated_text,
                    model: 'mixtral-8x7b',
                    provider: 'huggingface'
                };
            } catch (error) {
                logger.error('Hugging Face failed:', error);
            }
        }

        // If all fail, return MOCK data to keep system running (Self-Healing)
        logger.error('❌ All AI providers failed. Using MOCK fallback.');
        return {
            text: `[MOCK CONTENT] Generated because AI providers are unavailable.\n\nPrompt: ${prompt.substring(0, 50)}...`,
            model: 'mock-engine-v1',
            provider: 'fallback'
        };
    }

    async generateImage(prompt: string): Promise<string> {
        // Pollinations.ai URL format: https://pollinations.ai/p/{encoded_prompt}
        // Parameters: &width=1080&height=1080&seed=random&model=flux
        // This is 100% free and unlimited.

        logger.info(`🎨 Generating Image via Pollinations.ai: "${prompt.substring(0, 30)}..."`);

        try {
            const encodedPrompt = encodeURIComponent(prompt);
            const randomSeed = Math.floor(Math.random() * 1000000);
            const imageUrl = `https://pollinations.ai/p/${encodedPrompt}?width=1024&height=1024&seed=${randomSeed}&model=flux`;

            logger.debug(`🔗 URL: ${imageUrl}`);

            const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
            const base64 = Buffer.from(response.data, 'binary').toString('base64');

            logger.info('✅ Image generated successfully (Pollinations)');
            return base64;

        } catch (error: any) {
            logger.error(`❌ Pollinations Image Gen Failed: ${error.message}`);
            // Fallback to Hugging Face if Pollinations is down (rare)
            logger.warn('⚠️ Falling back to Hugging Face Inference...');
            try {
                if (!this.hf) {
                    throw new Error("Hugging Face Provider Unavailable for Fallback");
                }
                const response = await this.hf.textToImage({
                    model: 'stabilityai/stable-diffusion-xl-base-1.0',
                    inputs: prompt,
                });
                return Buffer.from(await response.arrayBuffer()).toString('base64');
            } catch (hfError) {
                logger.error('❌ Both Image Providers Failed.');
                throw hfError;
            }
        }
    }

    async generateBlogPost(topic: string, lang: string = 'en'): Promise<string> {
        const prompt = MASTER_PROMPTS[ROLES.WRITER].task_article(topic, lang);
        const system = getSystemPersona('WRITER', lang);
        const response = await this.generateText(prompt, 4000, system);
        return response.text;
    }

    async generateLogoPrompt(description: string, lang: string = 'en'): Promise<string> {
        const prompt = MASTER_PROMPTS[ROLES.VISUALS].task_prompt(description, lang);
        const system = getSystemPersona('VISUALS', lang);
        const response = await this.generateText(prompt, 150, system);
        return response.text;
    }

    async generateSocialContent(topic: string, count: number = 30, lang: string = 'en'): Promise<string[]> {
        const prompt = MASTER_PROMPTS[ROLES.SOCIAL].task_posts(topic, count, lang);
        const system = getSystemPersona('SOCIAL', lang);
        const response = await this.generateText(prompt, 3000, system);

        // Parse numbered list
        return response.text
            .split('\n')
            .filter(line => /^\d+\./.test(line))
            .map(line => line.replace(/^\d+\.\s*/, '').trim());
    }
}

// Export singleton
export const freeAI = new FreeAIProvider();
