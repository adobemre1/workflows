import { logger } from '../utils/logger';
import { SQLiteDatabase } from '../database/sqlite';

export interface LogEntry {
    timestamp: string;
    level: string;
    message: string;
}

export class LogService {
    private buffer: LogEntry[] = [];
    private maxLogs = 100;
    private db?: SQLiteDatabase;

    public setDb(db: SQLiteDatabase) {
        this.db = db;
        logger.info('LogService persistence active');
    }

    public push(message: string, level: string = 'info') {
        const entry: LogEntry = {
            timestamp: new Date().toLocaleTimeString(),
            level,
            message
        };

        // Memory buffer
        this.buffer.push(entry);
        if (this.buffer.length > this.maxLogs) {
            this.buffer.shift();
        }

        // DB Persistence
        if (this.db) {
            try {
                this.db.run(
                    'INSERT INTO telemetry_logs (timestamp, level, message) VALUES (?, ?, ?)',
                    [entry.timestamp, entry.level, entry.message]
                );
            } catch (err) {
                // Don't log error here to avoid infinite loop if DB fails
            }
        }

        // Console output
        if (level === 'error') logger.error(message);
        else if (level === 'warn') logger.warn(message);
        else logger.info(message);
    }

    public getLogs(): LogEntry[] {
        if (this.buffer.length === 0 && this.db) {
            try {
                const rows = this.db.query<any>('SELECT timestamp, level, message FROM telemetry_logs ORDER BY created_at DESC LIMIT 50');
                return rows.reverse();
            } catch (e) {
                return [];
            }
        }
        return [...this.buffer];
    }
}

export const logService = new LogService();
