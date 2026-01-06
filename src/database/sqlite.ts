import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

export class SQLiteDatabase {
  private db: Database.Database;

  constructor(dbPath: string = './revenue.db') {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    logger.info(`SQLite database initialized: ${dbPath}`);
  }

  async initialize(): Promise<void> {
    logger.info('Creating database schema...');

    const schema = `
      -- Orders table
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform TEXT NOT NULL,
        order_id TEXT UNIQUE NOT NULL,
        buyer_id TEXT NOT NULL,
        service_type TEXT NOT NULL,
        description TEXT,
        requirements TEXT,
        price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        delivered_at DATETIME
      );
      
      -- Revenue tracking
      CREATE TABLE IF NOT EXISTS revenue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        amount REAL NOT NULL,
        platform TEXT NOT NULL,
        strategy TEXT,
        recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );
      
      -- Content queue
      CREATE TABLE IF NOT EXISTS content_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform TEXT NOT NULL,
        content_type TEXT NOT NULL,
        title TEXT,
        content TEXT NOT NULL,
        metadata TEXT,
        status TEXT DEFAULT 'pending',
        scheduled_at DATETIME,
        published_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      -- Analytics
      CREATE TABLE IF NOT EXISTS analytics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        metric_name TEXT NOT NULL,
        metric_value REAL,
        dimensions TEXT,
        recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      -- Missions (YouTube/Content Automation)
      CREATE TABLE IF NOT EXISTS missions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        topic TEXT NOT NULL,
        status TEXT NOT NULL,
        progress REAL DEFAULT 0,
        video_url TEXT,
        error_message TEXT,
        scheduled_at DATETIME,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- System Telemetry Logs
      CREATE TABLE IF NOT EXISTS telemetry_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        level TEXT,
        message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
      CREATE INDEX IF NOT EXISTS idx_orders_platform ON orders(platform);
      CREATE INDEX IF NOT EXISTS idx_revenue_recorded_at ON revenue(recorded_at);
      CREATE INDEX IF NOT EXISTS idx_content_status ON content_queue(status);
      CREATE INDEX IF NOT EXISTS idx_missions_status ON missions(status);
      CREATE INDEX IF NOT EXISTS idx_logs_created ON telemetry_logs(created_at);
    `;

    this.db.exec(schema);
    logger.info('✅ Database schema created');
  }

  query<T = any>(sql: string, params: any[] = []): T[] {
    const stmt = this.db.prepare(sql);
    return stmt.all(...params) as T[];
  }

  transaction<T>(fn: () => T): T {
    return this.db.transaction(fn)();
  }

  run(sql: string, params: any[] = []): Database.RunResult {
    const stmt = this.db.prepare(sql);
    return stmt.run(...params);
  }

  close(): void {
    this.db.close();
  }
}

// Auto-initialize if run directly
if (require.main === module) {
  const db = new SQLiteDatabase();
  db.initialize().then(() => {
    logger.info('Database initialization complete');
    db.close();
  });
}
