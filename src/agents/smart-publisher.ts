
import { WorkflowEngine, WorkflowStep } from '../engine/workflow';
import { TrendScraper } from '../research/trend-scraper';
import { freeAI } from '../ai/free-provider';
import { langChainProvider } from '../ai/langchain-provider';
import { knowledgeBase } from '../data/knowledge-base';
import { MediumBot } from '../bots/medium-bot';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv'; // Load env
dotenv.config();

const prisma = new PrismaClient();

// Context: The "State" of our Article through the factory line
interface ArticleContext {
    trendKeyword?: string;
    volume?: string;
    finalTitle?: string;
    content?: string;
    publicUrl?: string;
}

// Step 1: Research
class ResearchStep implements WorkflowStep<ArticleContext, Partial<ArticleContext>> {
    name = "Research & Trend Analysis";
    async execute(ctx: ArticleContext): Promise<Partial<ArticleContext>> {
        const scraper = new TrendScraper();
        const trend = await scraper.getTopTrend();

        if (!trend) throw new Error("No trends found");

        // Enhance title with Knowledge Base
        const smartTitle = knowledgeBase.getHookForKeyword(trend.title);

        return {
            trendKeyword: trend.title,
            volume: trend.traffic,
            finalTitle: smartTitle
        };
    }
}

// Step 2: Content Generation (with Self-Correction loop logic potential)
class WritingStep implements WorkflowStep<ArticleContext, Partial<ArticleContext>> {
    name = "AI Writing & Optimization";
    async execute(ctx: ArticleContext): Promise<Partial<ArticleContext>> {
        if (!ctx.finalTitle) throw new Error("Missing title");

        // Generate using LangChain (Chain of Thought - Outline -> Draft -> Polish)
        const content = await langChainProvider.generateAdvancedArticle(ctx.finalTitle);

        // Here we could add a "Critique" call to AI to check quality
        // For MVP we just return
        return { content };
    }
}

// Step 3: Publishing
class PublishStep implements WorkflowStep<ArticleContext, Partial<ArticleContext>> {
    name = "Medium Platform Publishing";
    async execute(ctx: ArticleContext): Promise<Partial<ArticleContext>> {
        if (!ctx.finalTitle || !ctx.content) throw new Error("Content not ready");

        const bot = new MediumBot(process.env.MEDIUM_EMAIL!, process.env.MEDIUM_PASSWORD!);
        await bot.initialize();
        const url = await bot.publishArticle({
            title: ctx.finalTitle,
            content: ctx.content,
            tags: ['AI', 'Tech', 'Future', ctx.trendKeyword || 'News']
        });
        await bot.close();

        return { publicUrl: url };
    }
}

// Step 4: Archiving
class ArchiveStep implements WorkflowStep<ArticleContext, void> {
    name = "Database Archiving";
    async execute(ctx: ArticleContext): Promise<void> {
        if (ctx.publicUrl && ctx.finalTitle) {
            await prisma.article.create({
                data: {
                    title: ctx.finalTitle,
                    url: ctx.publicUrl,
                    status: 'PUBLISHED',
                    platform: 'Medium'
                }
            });
            logger.info("💾 Archive Complete.");
        }
    }
}

export class SmartPublisherAgent {
    async runCycle() {
        // Initialize Knowledge
        await knowledgeBase.load();

        // Build Workflow
        const engine = new WorkflowEngine<ArticleContext>({});

        engine
            .addStep(new ResearchStep())
            .addStep(new WritingStep())
            .addStep(new PublishStep())
            .addStep(new ArchiveStep());

        // Execute
        await engine.run();
    }
}
