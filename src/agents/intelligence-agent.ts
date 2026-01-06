
import { SQLiteDatabase } from '../database/sqlite';
import { logService } from '../monitoring/log-service';
import { freeAI } from '../ai/free-provider';
import { logger } from '../utils/logger';

export class IntelligenceAgent {
    constructor(private db: SQLiteDatabase) { }

    async analyzeViralPatterns(): Promise<string[]> {
        logService.push("🧠 IntelligenceAgent: Analyzing viral patterns and historical engagement...", "info");

        try {
            // 1. Fetch historical analytics
            const topMetrics = this.db.query(
                "SELECT metric_name, SUM(metric_value) as total FROM analytics GROUP BY metric_name ORDER BY total DESC LIMIT 10"
            );

            // 2. Fetch recent successful missions
            const successMissions = this.db.query(
                "SELECT topic FROM missions WHERE status = 'completed' ORDER BY updated_at DESC LIMIT 20"
            );

            const context = {
                metrics: topMetrics,
                topics: successMissions.map(m => m.topic)
            };

            // 3. Ask AI for niche optimization
            const prompt = `Based on these production metrics and successful topics, suggest 5 high-potential viral topics for the next cycle. 
            Data Context: ${JSON.stringify(context)}
            Format: Only return the topics as a comma-separated list.`;

            logService.push("🧠 IntelligenceAgent: Requesting AI-driven niche optimization...", "info");
            const response = await freeAI.generateText(prompt, 500);

            const suggestions = response.text.split(',').map(s => s.trim());
            logService.push(`✅ IntelligenceAgent: Viral clusters identified: ${suggestions.join(', ')}`, "info");

            return suggestions;

        } catch (error: any) {
            logger.error(`❌ IntelligenceAgent failed: ${error.message}`);
            return ["Apex Technology", "Autonomous AI", "Digital Revenue"]; // Fallback
        }
    }
}
