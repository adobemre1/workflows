import dotenv from 'dotenv';
import { SimpleSQLite } from '../database/simple-sqlite';
import { StatusReporter } from '../monitoring/status-reporter';
import { advancedBot } from '../notifications/advanced-telegram';
import { logger } from '../utils/logger';

import { RevenueTracker } from '../analytics/revenue-tracker';

dotenv.config();

export class RevenueEngine {
  private db: SimpleSQLite;
  private statusReporter: StatusReporter;
  private revenueTracker: RevenueTracker;

  constructor() {
    this.db = new SimpleSQLite('./revenue.db');
    this.statusReporter = new StatusReporter();
    this.revenueTracker = new RevenueTracker(this.db);

    // Inject tracker into Bot
    advancedBot.setTracker(this.revenueTracker);
  }

  async initialize(): Promise<void> {
    logger.info('🚀 Initializing Revenue Engine...\n');

    // Initialize database
    try {
      await this.db.initialize();
      logger.info('✅ Database: Connected');
    } catch (error) {
      logger.error('❌ Database initialization failed:', error);
      throw error;
    }

    // Start Telegram bot
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      logger.info('✅ Telegram: Starting advanced bot...');
      await advancedBot.start();
    } else {
      logger.info('ℹ️  Telegram: Inactive');
    }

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
}
