
import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from '../utils/logger';
import dotenv from 'dotenv';

dotenv.config();

export class GoogleProvider {
    private genAI: GoogleGenerativeAI | null = null;
    private model: any;
    private isEnabled: boolean = false;

    constructor() {
        if (!process.env.GEMINI_API_KEY) {
            logger.warn("⚠️ GEMINI_API_KEY missing. Google Provider (Vision) will be DISABLED.");
            this.isEnabled = false;
        } else {
            try {
                this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                // Using Gemini 1.5 Flash as the standard free workhorse
                this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                this.isEnabled = true;
                logger.info("🧠 Google Gemini (Flash) Provider Initialized");
            } catch (error) {
                logger.error("❌ Failed to initialize Gemini:", error);
                this.isEnabled = false;
            }
        }
    }

    /**
     * Specialized for Large Context / Vision Tasks
     */
    async analyzeContent(prompt: string, mimeType?: string, dataBuffer?: Buffer): Promise<string> {
        if (!this.isEnabled) {
            return "Vision Analysis Unavailable (Missing API Key or Disabled).";
        }

        try {
            logger.info("👀 Gemini Thinking...");
            let result;

            if (mimeType && dataBuffer) {
                // Multimodal Request
                const imagePart = {
                    inlineData: {
                        data: dataBuffer.toString("base64"),
                        mimeType
                    },
                };
                result = await this.model.generateContent([prompt, imagePart]);
            } else {
                // Text Request
                result = await this.model.generateContent(prompt);
            }

            const response = await result.response;
            const text = response.text();
            return text;

        } catch (error: any) {
            logger.error(`❌ Gemini Error: ${error.message}`);
            throw error;
        }
    }

    /**
     * Standard text generation wrapper
     */
    async generateText(prompt: string): Promise<string> {
        return this.analyzeContent(prompt);
    }
}

export const googleAI = new GoogleProvider();
