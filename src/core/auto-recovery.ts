
import { SQLiteDatabase } from '../database/sqlite';
import { logService } from '../monitoring/log-service';
import { logger } from '../utils/logger';

export class AutoRecoveryManager {
    private db: SQLiteDatabase;
    private interval: NodeJS.Timeout | null = null;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    start(checkIntervalMs: number = 60000) {
        logService.push("🛡️ AutoRecoveryManager: Activated. Monitoring for failed assets...", "info");
        this.interval = setInterval(() => this.checkAndRecover(), checkIntervalMs);
    }

    stop() {
        if (this.interval) clearInterval(this.interval);
    }

    private async checkAndRecover() {
        try {
            // Find missions in 'failed' status that haven't been retired too much
            const failedMissions = this.db.query<any>(
                "SELECT * FROM missions WHERE status = 'failed' AND updated_at > datetime('now', '-24 hours')"
            );

            if (failedMissions.length > 0) {
                logService.push(`🛡️ AutoRecovery: Found ${failedMissions.length} failed missions. Attempting restoration...`, "warn");

                for (const mission of failedMissions) {
                    await this.recoverMission(mission);
                }
            }
        } catch (error: any) {
            logger.error(`❌ AutoRecovery check failed: ${error.message}`);
        }
    }

    private async recoverMission(mission: any) {
        logService.push(`🛡️ Repairing mission "${mission.topic}" (${mission.type})...`, "info");

        try {
            // Logic to re-trigger the mission
            // For MVP, we set it back to 'pending' to be picked up by the next cycle
            this.db.run(
                "UPDATE missions SET status = 'pending', error_message = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                [mission.id]
            );
            logService.push(`✅ Mission "${mission.topic}" reset to PENDING.`, "info");
        } catch (error: any) {
            logService.push(`❌ Restoration failed for ${mission.id}: ${error.message}`, "error");
        }
    }
}
