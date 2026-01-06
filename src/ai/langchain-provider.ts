import { ChatGroq } from "@langchain/groq";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import dotenv from 'dotenv';
import { logger } from '../utils/logger';
import { ROLES, MASTER_PROMPTS, getSystemPersona } from './master-prompts';

// Load env explicitly
dotenv.config();

/**
 * Advanced AI Provider using LangChain and Groq.
 * Implements a "Chain of Thought" workflow for high-quality content.
 */
export class LangChainProvider {
    private model: ChatGroq;

    constructor() {
        if (!process.env.GROQ_API_KEY) {
            throw new Error("GROQ_API_KEY is missing from .env");
        }

        this.model = new ChatGroq({
            apiKey: process.env.GROQ_API_KEY,
            model: "llama-3.3-70b-versatile", // Use the verified high-performance model
            temperature: 0.7
        });

        logger.info("🧠 LangChain Provider Initialized (Llama 3.3)");
    }

    /**
     * Generates a comprehensive article using a multi-step chain:
     * 1. Outline Architect
     * 2. Content Writer
     * 3. SEO Editor
     */
    async generateAdvancedArticle(topic: string): Promise<string> {
        logger.info(`🔗 Starting LangChain Workflow for: "${topic}"`);

        // Step 1: Create Outline
        const outline = await this.createOutline(topic);
        logger.info("📝 Outline Generated");

        // Step 2: Write Draft
        const draft = await this.writeDraft(topic, outline);
        logger.info("✍️ Draft Written");

        // Step 3: Polish (SEO & Formatting)
        const finalArticle = await this.polishContent(draft);
        logger.info("✨ Article Polished");

        return finalArticle;
    }

    private async createOutline(topic: string): Promise<string> {
        const messages = [
            new SystemMessage(getSystemPersona('STRATEGIST')),
            new HumanMessage(MASTER_PROMPTS[ROLES.STRATEGIST].task_outline(topic))
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    private async writeDraft(topic: string, outline: string): Promise<string> {
        // Technically we are using Writer persona here directly
        const prompt = MASTER_PROMPTS[ROLES.WRITER].task_article(`${topic}\n\nOutline:\n${outline}`);

        const messages = [
            new SystemMessage(getSystemPersona('WRITER')),
            new HumanMessage(prompt)
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    private async polishContent(draft: string): Promise<string> {
        const messages = [
            new SystemMessage(getSystemPersona('EDITOR')),
            new HumanMessage(MASTER_PROMPTS[ROLES.EDITOR].task_polish(draft))
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    async generateText(prompt: string, systemPrompt?: string): Promise<string> {
        const messages = [
            new SystemMessage(systemPrompt || "You are a helpful AI assistant specialized in content creation and SEO optimization."),
            new HumanMessage(prompt)
        ];
        const response = await this.model.invoke(messages);
        return String(response.content);
    }
}

// Singleton export
export const langChainProvider = new LangChainProvider();
