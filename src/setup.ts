#!/usr/bin/env node

import { logger } from './utils/logger';
import * as readline from 'readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

function ask(question: string): Promise<string> {
    return new Promise(resolve => {
        rl.question(question, answer => resolve(answer));
    });
}

async function setup() {
    console.log(`
╔═══════════════════════════════════════════╗
║   eCy Revenue Engine - Initial Setup      ║
╚═══════════════════════════════════════════╝
  `);

    logger.info('Starting interactive setup...');

    // API Keys
    console.log('\n📝 API Keys Configuration:');
    const openaiKey = await ask('OpenAI API Key: ');
    const anthropicKey = await ask('Anthropic API Key (optional): ');

    // Platform Credentials
    console.log('\n🔐 Platform Credentials:');
    const fiverrEmail = await ask('Fiverr Email: ');
    const fiverrPassword = await ask('Fiverr Password: ');
    const upworkEmail = await ask('Upwork Email: ');
    const upworkPassword = await ask('Upwork Password: ');

    // Telegram (optional)
    console.log('\n📱 Telegram Notifications (optional):');
    const telegramToken = await ask('Telegram Bot Token (leave empty to skip): ');
    const telegramChatId = await ask('Telegram Chat ID (leave empty to skip): ');

    // Generate .env file
    const envContent = `# eCy Revenue Engine Configuration
# Generated: ${new Date().toISOString()}

NODE_ENV=production

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/revenue_engine
REDIS_URL=redis://localhost:6379

# AI APIs
OPENAI_API_KEY=${openaiKey}
ANTHROPIC_API_KEY=${anthropicKey}
REPLICATE_API_TOKEN=

# Platform Credentials
FIVERR_EMAIL=${fiverrEmail}
FIVERR_PASSWORD=${fiverrPassword}
UPWORK_EMAIL=${upworkEmail}
UPWORK_PASSWORD=${upworkPassword}
MEDIUM_EMAIL=
MEDIUM_PASSWORD=
YOUTUBE_EMAIL=
YOUTUBE_PASSWORD=

# Telegram
TELEGRAM_BOT_TOKEN=${telegramToken}
TELEGRAM_CHAT_ID=${telegramChatId}

# System
PORT=3001
LOG_LEVEL=info
VAULT_MASTER_KEY=${Math.random().toString(36).substring(2, 15)}
`;

    const fs = require('fs');
    fs.writeFileSync('.env', envContent);

    console.log('\n✅ Configuration saved to .env');
    console.log('\n🚀 Next steps:');
    console.log('1. Start infrastructure: docker-compose up -d');
    console.log('2. Start the engine: npm run dev');
    console.log('3. Monitor dashboard: http://localhost:3001');

    rl.close();
}

setup().catch(console.error);
