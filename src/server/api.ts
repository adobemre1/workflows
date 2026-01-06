import express from 'express';
import cors from 'cors';
import { logger } from '../utils/logger';
import { logService } from '../monitoring/log-service';
import { youtubeManager } from '../youtube/youtube-manager';
import { RevenueTracker } from '../analytics/revenue-tracker';
import { MissionTracker } from '../analytics/mission-tracker';

const app = express();
const PORT = 3001;

let revenueTracker: RevenueTracker | null = null;
let missionTracker: MissionTracker | null = null;

app.use(cors());
app.use(express.json());

// 0. Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now(), version: 'Platinum-v6.0' });
});

app.get('/api/stats', async (req, res) => {
    try {
        if (revenueTracker) {
            const stats = await revenueTracker.getStats();
            return res.json(stats);
        }

        // Fallback to log-based stats if tracker isn't injected yet
        const logs = logService.getLogs();
        const successCount = logs.filter(l => l.message.includes('SUCCESS') || l.message.includes('COMPLETE')).length;
        const failCount = logs.filter(l => l.level === 'error' || l.message.includes('FAILED')).length;

        res.json({
            today: { orders: 0, revenue: 0, deliveries: 0, shorts: successCount, articles: 0 },
            thisWeek: { orders: 0, revenue: 0, avgOrderValue: 0 },
            thisMonth: { totalRevenue: 0, passiveIncome: 0, activeIncome: 0 },
            automation: {
                successRate: logs.length > 0 ? (successCount / (successCount + failCount || 1)) * 100 : 100,
                avgProcessingTime: 120,
                customerSatisfaction: 5.0
            },
            projections: { nextDay: 0, weekProjection: 0, monthProjection: 0, growthRate: 15, confidence: 100, trend: 'UP' }
        });
    } catch (error) {
        res.status(500).json({ error: 'Stats collection failed' });
    }
});

// 1.5 Active Missions
app.get('/api/missions', async (req, res) => {
    try {
        if (missionTracker) {
            const missions = await missionTracker.getActiveMissions();
            return res.json(missions);
        }
        res.json([]);
    } catch (error) {
        res.json([]);
    }
});

// 2. Logs Endpoint
// 2. Logs Endpoint (Now using the persistent LogService)
app.get('/api/logs', (req, res) => {
    res.json(logService.getLogs());
});

// 3. Trigger Manual Cycle
// 3. Trigger Manual Cycle (Using YouTubeManager directly for consistency)
app.post('/api/trigger', async (req, res) => {
    logger.info("⚡ API Trigger received: Starting Viral Cycle manually.");

    // Non-blocking call
    youtubeManager.runAutomationCycle("manual-trigger").catch(e => logger.error("Cycle failed", e));

    res.json({ success: true, message: "Cycle started" });
});

// 4. Boost/Search Topic
app.post('/api/boost', async (req, res) => {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: "Topic required" });

    logger.info(`🚀 Boosting Topic via API: "${topic}"`);
    youtubeManager.runAutomationCycle(topic).catch(e => logger.error("Boost failed", e));

    res.json({ success: true, message: `Boosted ${topic}` });
});

export function startServer(tracker?: RevenueTracker, missions?: MissionTracker) {
    if (tracker) revenueTracker = tracker;
    if (missions) missionTracker = missions;

    app.listen(PORT, () => {
        logger.info(`🌐 Platinum API Server running on http://localhost:${PORT}`);
    });
}

// Auto-start if run directly
if (require.main === module) {
    startServer();
}
