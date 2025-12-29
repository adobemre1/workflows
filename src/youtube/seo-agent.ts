
import { LangChainProvider } from '../ai/langchain-provider';
import { logger } from '../utils/logger';

export interface ViralMetadata {
    title: string;
    description: string;
    tags: string[];
    keywords: string[];
    cta: string;
}

export class YouTubeSEOAgent {
    private ai: LangChainProvider;

    constructor() {
        this.ai = new LangChainProvider();
    }

    /**
     * Researches a topic and generates viral-optimized metadata.
     */
    async generateViralPackage(topic: string): Promise<ViralMetadata> {
        logger.info(`🔍 Performing Viral SEO Research for: "${topic}"...`);

        const prompt = `
            You are a YouTube Viral Growth Expert specialized in maximizing CTR (Click-Through Rate) and Search reach.
            Topic: "${topic}"

            Instructions:
            1. Identify 5 high-traffic SEO keywords for this topic.
            2. Generate a viral, high-CTR "YouTube Shorts" title (use emojis, hooks, and keep it under 100 chars).
            3. Write a short, keyword-optimized description (include hashtags).
            4. Suggest a compelling Call to Action (CTA) for subscribers.
            5. Provide 10 relevant tags.

            Return the result ONLY as a JSON object with these keys: 
            "keywords" (array), "title" (string), "description" (string), "cta" (string), "tags" (array).
        `;

        try {
            const rawResponse = await this.ai.generateText(prompt);
            // Extract JSON from response (handling potential markdown)
            const jsonStr = rawResponse.match(/\{[\s\S]*\}/)?.[0] || rawResponse;
            const data = JSON.parse(jsonStr);

            const metadata: ViralMetadata = {
                title: data.title || `${topic} #shorts`,
                description: data.description || `Amazing ${topic} moments.`,
                tags: data.tags || [topic, 'viral', 'shorts'],
                keywords: data.keywords || [topic],
                cta: data.cta || 'Subscribe for more!'
            };

            logger.info(`✅ Viral SEO Package generated: "${metadata.title}"`);
            return metadata;

        } catch (error) {
            logger.error('❌ SEO Agent failed, using fallback metadata.', error);
            return {
                title: `${topic} - VIRAL MOMENTS 2025 #shorts`,
                description: `Best of ${topic} compilation. Subscribe for more content! #viral #shorts`,
                tags: [topic, 'viral', 'shorts', '2025'],
                keywords: [topic],
                cta: 'Subscribe for daily updates!'
            };
        }
    }
}
