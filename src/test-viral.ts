
import { ViralContentAgent } from './agents/viral-content-agent';
import { logger } from './utils/logger';

async function testViral() {
    const agent = new ViralContentAgent();
    try {
        const path = await agent.autoGenerateFromTrends('US');
        console.log(`\n✨ SUCCESS! Viral content generated at:\n${path}`);
    } catch (error) {
        logger.error('Viral generation failed:', error);
    }
}

testViral();
