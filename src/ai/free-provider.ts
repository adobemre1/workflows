import Groq from 'groq-sdk';
import { HfInference } from '@huggingface/inference';
import { logger } from '../utils/logger';
import dotenv from 'dotenv';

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

    async generateText(prompt: string, maxTokens: number = 1000): Promise<AIResponse> {
        // Try Groq first (fastest and best)
        if (this.groq) {
            try {
                const response = await this.groq.chat.completions.create({
                    model: 'llama-3.3-70b-versatile', // Free, super fast!
                    messages: [{ role: 'user', content: prompt }],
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
                const response = await this.hf.textGeneration({
                    model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
                    inputs: prompt,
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
        if (!this.hf) {
            logger.warn('⚠️ HUGGINGFACE_TOKEN missing. Using MOCK image generation.');
            // Return a simple 1x1 gray pixel base64
            return 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
        }

        try {
            // Use free SDXL model
            const blob = await this.hf.textToImage({
                model: 'stabilityai/stable-diffusion-xl-base-1.0',
                inputs: prompt,
            });

            // Convert blob to base64 or save
            const buffer = Buffer.from(await blob.arrayBuffer());
            logger.info('✅ Image generated (FREE)');

            return buffer.toString('base64');
        } catch (error) {
            logger.error('Image generation failed:', error);
            throw error;
        }
    }

    async generateBlogPost(topic: string): Promise<string> {
        const prompt = `Write a comprehensive, SEO-optimized blog article about: ${topic}

Structure:
1. Compelling title
2. Hook opening (problem statement)
3. Main content with H2 headings
4. Actionable tips and examples
5. Strong conclusion with CTA

Length: 1500+ words
Tone: Professional, engaging
Format: Markdown

Write the full article now:`;

        const response = await this.generateText(prompt, 4000);
        return response.text;
    }

    async generateLogoPrompt(description: string): Promise<string> {
        const prompt = `Create a detailed image generation prompt for a professional business logo based on: ${description}

Requirements:
- Modern and minimalist design
- Vector style, clean lines
- Professional color scheme
- Suitable for business use

Return only the image generation prompt (1-2 sentences):`;

        const response = await this.generateText(prompt, 150);
        return response.text;
    }

    async generateSocialContent(topic: string, count: number = 30): Promise<string[]> {
        const prompt = `Create ${count} engaging social media posts about: ${topic}

Requirements:
- Mix of formats (tips, questions, quotes)
- Include relevant hashtags
- Platform-optimized (Instagram/LinkedIn/Twitter)
- Engaging and actionable

Format: Numbered list

Generate all ${count} posts now:`;

        const response = await this.generateText(prompt, 3000);

        // Parse numbered list
        return response.text
            .split('\n')
            .filter(line => /^\d+\./.test(line))
            .map(line => line.replace(/^\d+\.\s*/, '').trim());
    }
}

// Export singleton
export const freeAI = new FreeAIProvider();
