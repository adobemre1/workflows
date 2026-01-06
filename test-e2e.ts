
import { SQLiteDatabase } from './src/database/sqlite';
import { logService } from './src/monitoring/log-service';
import { SupremeController } from './src/supreme-controller';
import { YouTubeTrendOrchestrator } from './src/youtube/trend-orchestrator';

async function runE2ETest() {
    console.log("🚀 STARTING E2E SUPREME TEST...");

    // 1. Initialize Persistence
    const db = new SQLiteDatabase();
    await db.initialize();
    logService.setDb(db);

    // 2. Setup Controller
    const controller = new SupremeController();

    // 3. Mock Trend (Force our topic for traceability)
    const testTopic = "Neural Engineering 2025";
    (controller as any).trendSync.getWinningTopic = async () => ({
        topic: testTopic,
        score: 99
    });

    console.log(`🎯 TARGET TOPIC: ${testTopic}`);

    try {
        await controller.runSupremeCycle('en');
        console.log("✅ E2E MISSION SUCCESSFUL");
    } catch (err) {
        console.error("❌ E2E MISSION FAILED:", err);
    }
}

runE2ETest();
