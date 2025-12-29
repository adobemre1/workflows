import initSqlJs from 'sql.js';
import * as fs from 'fs';
import { logger } from '../utils/logger';

export class SimpleSQLite {
    private db: any = null;
    private SQL: any = null;
    private dbPath: string;

    constructor(dbPath: string = './revenue.db') {
        this.dbPath = dbPath;
    }

    async initialize(): Promise<void> {
        this.SQL = await initSqlJs();

        try {
            // Load existing database if it exists
            if (fs.existsSync(this.dbPath)) {
                const buffer = fs.readFileSync(this.dbPath);
                this.db = new this.SQL.Database(buffer);
                logger.info(`Database loaded from ${this.dbPath}`);
            } else {
                this.db = new this.SQL.Database();
                logger.info('New database created');
            }
        } catch (error) {
            this.db = new this.SQL.Database();
            logger.info('New database created');
        }

        await this.createSchema();
    }

    private async createSchema(): Promise<void> {
        const schema = `
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform TEXT NOT NULL,
        order_id TEXT UNIQUE NOT NULL,
        buyer_id TEXT NOT NULL,
        service_type TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS revenue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        amount REAL NOT NULL,
        platform TEXT NOT NULL,
        strategy TEXT,
        recorded_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS analytics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        metric_name TEXT NOT NULL,
        metric_value REAL,
        recorded_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `;

        this.db.run(schema);
        this.save();
        logger.info('✅ Database schema created');
    }

    query(sql: string, params: any[] = []): any[] {
        const stmt = this.db.prepare(sql);
        stmt.bind(params);

        const results = [];
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
        stmt.free();

        return results;
    }

    run(sql: string, params: any[] = []): void {
        this.db.run(sql, params);
        this.save();
    }

    save(): void {
        const data = this.db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(this.dbPath, buffer);
    }

    close(): void {
        if (this.db) {
            this.save();
            this.db.close();
        }
    }
}
