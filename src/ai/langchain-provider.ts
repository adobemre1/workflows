import { ChatGroq } from "@langchain/groq";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import dotenv from 'dotenv';
import { logger } from '../utils/logger';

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
            new SystemMessage("You are an expert content strategist. Create a detailed blog post outline designed for high engagement and SEO."),
            new HumanMessage(`Create a structured outline for an article about: "${topic}". 
            Include:
            - Catchy Title
            - Introduction Hook
            - 3-4 Main H2 Headings with brief bullet points
            - Conclusion with Call to Action
            Return ONLY the outline.`)
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    private async writeDraft(topic: string, outline: string): Promise<string> {
        const messages = [
            new SystemMessage("You are a professional copywriter. Write a full blog post based on the provided outline. Use a conversational but authoritative tone."),
            new HumanMessage(`Topic: ${topic}
            
            Outline:
            ${outline}
            
            Instructions:
            - Write the full content.
            - Use Markdown formatting.
            - Expand on every bullet point.
            - Make it engaging and at least 1000 words logic equivalent.`)
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    private async polishContent(draft: string): Promise<string> {
        const messages = [
            new SystemMessage("You are an expert editor. Review the content for SEO, readability, and formatting. Ensure it is ready for publication on Medium."),
            new HumanMessage(`Review and Polish this draft:
            
            ${draft}
            
            Tasks:
            - Fix any grammar issues.
            - Ensure H1, H2, H3 tags are correct.
            - Add a "Key Takeaways" section at the top if missing.
            - Ensure the Tone is consistent.
            - Return the FINAL Markdown content only.`)
        ];

        const response = await this.model.invoke(messages);
        return String(response.content);
    }

    async generateText(prompt: string): Promise<string> {
        const messages = [
            new SystemMessage("You are a helpful AI assistant specialized in content creation and SEO optimization."),
            new HumanMessage(prompt)
        ];
        const response = await this.model.invoke(messages);
        return String(response.content);
    }
}

// Singleton export
export const langChainProvider = new LangChainProvider();
