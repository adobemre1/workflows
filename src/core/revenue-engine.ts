import dotenv from 'dotenv';
import { SQLiteDatabase } from '../database/sqlite';
import { StatusReporter } from '../monitoring/status-reporter';
import { advancedBot } from '../notifications/advanced-telegram';
import { logger } from '../utils/logger';
import { startServer } from '../server/api';

import { RevenueTracker } from '../analytics/revenue-tracker';
import { MissionTracker } from '../analytics/mission-tracker';
import { logService } from '../monitoring/log-service';
import { AutoRecoveryManager } from './auto-recovery';
import { EngagementTracker } from '../analytics/engagement-tracker';

dotenv.config();

export class RevenueEngine {
  private db: SQLiteDatabase;
  private statusReporter: StatusReporter;
  private revenueTracker: RevenueTracker;
  private missionTracker: MissionTracker;
  private recoveryManager: AutoRecoveryManager;
  private engagementTracker: EngagementTracker;

  constructor() {
    this.db = new SQLiteDatabase('./revenue.db');
    logService.setDb(this.db);
    this.revenueTracker = new RevenueTracker(this.db);
    this.statusReporter = new StatusReporter(this.revenueTracker);
    this.missionTracker = new MissionTracker(this.db);
    this.recoveryManager = new AutoRecoveryManager(this.db);
    this.engagementTracker = new EngagementTracker(this.db);

    // Inject tracker into Bot
    advancedBot.setTracker(this.revenueTracker);
  }

  async initialize(): Promise<void> {
    logger.info('🚀 Initializing Revenue Engine...\n');

    // 1. Environment Health Check
    this.checkEnvironment();

    // 2. Initialize database
    try {
      await this.db.initialize();
      logger.info('✅ Database: Connected');
    } catch (error: any) {
      logService.push(`❌ Database initialization failed: ${error.message}`, "error");
      throw error;
    }

    // 3. Start Recovery Manager
    this.recoveryManager.start();

    // 4. Start Telegram bot
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      logger.info('✅ Telegram: Starting advanced bot...');
      await advancedBot.start();
    } else {
      logger.info('ℹ️  Telegram: Inactive');
    }

    // Start Platinum API Server
    startServer(this.revenueTracker, this.missionTracker);
    logger.info('✅ Platinum API Server: http://localhost:3001');

    logger.info('✅ Revenue Engine: Ready\n');
  }

  async start(): Promise<void> {
    logger.info('📊 Starting services...\n');

    // Start status reporter
    await this.statusReporter.start();
    logger.info('✅ Status Reporter: Started (every 5 minutes)');

    logger.info('\n' + '='.repeat(50));
    logger.info('🎉 REVENUE ENGINE IS RUNNING!');
    logger.info('='.repeat(50));
    logger.info('\n📱 Telegram: Interactive commands active');
    logger.info('   • /menu - Quick access menu');
    logger.info('   • /stats - System statistics');
    logger.info('   • /orders - Order status');
    logger.info('   • /revenue - Revenue report');
    logger.info('   • /help - Help & commands');
    logger.info('\n🤖 AI: Groq Llama 3.1 70B (FREE)');
    logger.info('💾 Database: SQLite');
    logger.info('\n💰 Ready to earn! Waiting for first order...\n');
  }

  async stop(): Promise<void> {
    logger.info('Stopping services...');
    this.db.close();

    await advancedBot.sendMessage('⚠️ *Sistem kapatıldı*');
    logger.info('✅ All services stopped');
  }

  private checkEnvironment() {
    logService.push("🩺 Running Environment Health Check...", "info");
    const required = ['GROQ_API_KEY', 'PEXELS_API_KEY'];
    let healthy = true;

    for (const key of required) {
      if (!process.env[key]) {
        logService.push(`⚠️ Missing Environment Variable: ${key}`, "warn");
        healthy = false;
      }
    }

    if (healthy) {
      logService.push("✅ System Environment: HEALTHY", "info");
    } else {
      logService.push("🚨 System Environment: DEGRADED (Check .env)", "warn");
    }
  }
}
