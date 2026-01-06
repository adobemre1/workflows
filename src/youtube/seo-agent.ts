import { YouTubeSEOAnalyzer } from './seo-analyzer';
import { logger } from '../utils/logger';

export interface ViralMetadata {
    title: string;
    description: string;
    tags: string[];
    keywords: string[];
    cta: string;
    voiceoverScript: string;
    visualCues: string;
    score: number;
}

export class YouTubeSEOAgent {
    private analyzer: YouTubeSEOAnalyzer;

    constructor() {
        this.analyzer = new YouTubeSEOAnalyzer();
    }

    /**
     * Researches a topic using Deep Intelligence and generates a complete viral package.
     */
    async generateViralPackage(topic: string): Promise<ViralMetadata> {
        logger.info(`🔍 Performing Deep Viral Research for: "${topic}"...`);

        // 1. Deep Competitive Analysis (Internal AI Synthesis)
        const seoPackage = await this.analyzer.analyzeCompetition(topic);

        // 2. Map to ViralMetadata shape
        const metadata: ViralMetadata = {
            title: seoPackage.optimizedTitle,
            description: seoPackage.optimizedDescription,
            tags: seoPackage.tags,
            keywords: seoPackage.tags, // Using tags as keywords for simplicity and relevance
            cta: "Like & Subscribe for more!",
            voiceoverScript: seoPackage.voiceoverScript,
            visualCues: seoPackage.visualCues,
            score: seoPackage.score
        };

        logger.info(`✅ Supreme Viral Package generated: "${metadata.title}" (Score: ${metadata.score}/100)`);
        return metadata;
    }
}
