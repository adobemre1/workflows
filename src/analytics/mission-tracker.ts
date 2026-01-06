import { SQLiteDatabase } from '../database/sqlite';
import { logger } from '../utils/logger';

export interface Mission {
    id?: number;
    type: string;
    topic: string;
    status: string;
    progress: number;
    video_url?: string;
    error_message?: string;
    scheduled_at?: string;
}

export class MissionTracker {
    constructor(private db: SQLiteDatabase) { }

    async createMission(mission: Mission): Promise<number> {
        const result = this.db.run(
            `INSERT INTO missions (type, topic, status, progress, scheduled_at) 
             VALUES (?, ?, ?, ?, ?)`,
            [mission.type, mission.topic, mission.status, mission.progress, mission.scheduled_at]
        );
        return result.lastInsertRowid as number;
    }

    async updateMission(id: number, updates: Partial<Mission>): Promise<void> {
        const keys = Object.keys(updates);
        if (keys.length === 0) return;

        const setClause = keys.map(k => `${k} = ?`).join(', ');
        const params = [...Object.values(updates), id];

        this.db.run(
            `UPDATE missions SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            params
        );
    }

    async getActiveMissions(): Promise<Mission[]> {
        return this.db.query<Mission>(
            `SELECT * FROM missions WHERE status != 'completed' AND status != 'failed' ORDER BY updated_at DESC LIMIT 5`
        );
    }
}
