import OpenAI from 'openai';
import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export interface ContentPiece {
    type: 'article' | 'video_script' | 'social_post';
    title: string;
    content: string;
    tags: string[];
    metadata?: Record<string, any>;
}

export class ContentGenerationAgent {

    async generateMonthlyContent(topic: string): Promise<ContentPiece[]> {
        logger.info(`Generating 30 days of content for topic: ${topic}`);

        const topics = await this.researchTrendingTopics(topic);
        const content: ContentPiece[] = [];

        for (const subtopic of topics.slice(0, 30)) {
            // Generate article
            const article = await this.generateArticle(subtopic);
            content.push(article);

            // Small delay to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        logger.info(`✅ Generated ${content.length} pieces of content`);
        return content;
    }

    private async researchTrendingTopics(mainTopic: string): Promise<string[]> {
        const prompt = `Generate 30 trending subtopics related to: ${mainTopic}
    
    Requirements:
    - SEO-friendly topics
    - Evergreen content ideas
    - High engagement potential
    - Diverse angles
    
    Return as a numbered list.`;

        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                { role: "system", content: "You are a content strategist." },
                { role: "user", content: prompt }
            ],
            max_tokens: 1000,
        });

        const topics = response.choices[0].message.content
            ?.split('\n')
            .filter(line => line.match(/^\d+\./))
            .map(line => line.replace(/^\d+\.\s*/, '').trim())
            || [];

        return topics;
    }

    async generateArticle(topic: string): Promise<ContentPiece> {
        logger.info(`Generating article: ${topic}`);

        const prompt = `Write a comprehensive, SEO-optimized article about: ${topic}
    
    Structure:
    1. Compelling title
    2. Hook opening
    3. Problem statement
    4. Solution/Value delivery
    5. Actionable steps
    6. Conclusion with CTA
    
    Length: 1500+ words
    Tone: Professional, engaging
    SEO: Natural keyword integration`;

        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                { role: "system", content: "You are an expert content writer optimizing for SEO and engagement." },
                { role: "user", content: prompt }
            ],
            max_tokens: 4000,
        });

        const content = response.choices[0].message.content || '';

        // Extract title (first line)
        const lines = content.split('\n');
        const title = lines[0].replace(/^#\s*/, '').trim();

        // Generate tags
        const tags = await this.generateTags(topic);

        return {
            type: 'article',
            title,
            content,
            tags,
            metadata: {
                wordCount: content.split(/\s+/).length,
                generatedAt: new Date().toISOString(),
            },
        };
    }

    async generateVideoScript(topic: string): Promise<ContentPiece> {
        const prompt = `Create a YouTube Shorts script (60 seconds) about: ${topic}
    
    Format:
    - Hook (0-3s): Attention grabber
    - Problem (3-15s): Pain point
    - Solution (15-45s): Value delivery
    - CTA (45-60s): Action step
    
    Make it punchy and visual-friendly.`;

        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                { role: "system", content: "You are a viral video scriptwriter." },
                { role: "user", content: prompt }
            ],
            max_tokens: 500,
        });

        return {
            type: 'video_script',
            title: topic,
            content: response.choices[0].message.content || '',
            tags: await this.generateTags(topic),
        };
    }

    private async generateTags(topic: string): Promise<string[]> {
        const prompt = `Generate 5 SEO-optimized tags for: ${topic}
    Return only the tags, comma-separated.`;

        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 100,
        });

        return response.choices[0].message.content
            ?.split(',')
            .map(tag => tag.trim())
            || [];
    }

    async saveContent(content: ContentPiece, directory: string): Promise<string> {
        const filename = `${Date.now()}_${content.type}_${content.title.substring(0, 30)}.md`;
        const filepath = path.join(directory, filename);

        await fs.mkdir(directory, { recursive: true });

        const fileContent = `# ${content.title}

${content.content}

---
Tags: ${content.tags.join(', ')}
Type: ${content.type}
Generated: ${content.metadata?.generatedAt || new Date().toISOString()}
`;

        await fs.writeFile(filepath, fileContent);
        logger.info(`Content saved: ${filepath}`);

        return filepath;
    }
}
