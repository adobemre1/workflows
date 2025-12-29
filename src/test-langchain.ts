import { langChainProvider } from './ai/langchain-provider';
import { logger } from './utils/logger';

async function testLangChain() {
    logger.info("🧪 Starting LangChain Integration Test...");
    logger.info("Subject: 'The Future of AI Agents in 2025'");

    try {
        const article = await langChainProvider.generateAdvancedArticle('The Future of AI Agents in 2025');

        console.log("\n============================================");
        console.log("📄 FINAL GENERATED ARTICLE");
        console.log("============================================\n");
        console.log(article);
        console.log("\n============================================");

        logger.info("✅ Test Completed Successfully");
    } catch (error) {
        logger.error("❌ Test Failed:", error);
    }
}

testLangChain();
