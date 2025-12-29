
import { Client, LocalAuth } from 'whatsapp-web.js';
import { logger } from '../utils/logger';

async function checkWhatsAppHealth() {
    logger.info('🏥 Starting WhatsApp Session Health Check...');

    const client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: {
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
    });

    // Timeout (30s)
    const timeout = setTimeout(() => {
        logger.error('❌ TIMEOUT: WhatsApp failed to connect in 30s');
        process.exit(1);
    }, 30000);

    client.on('qr', () => {
        clearTimeout(timeout);
        logger.error('❌ HEALTH CHECK FAILED: QR Code requested. Session is INVALID or EXPIRED.');
        logger.info('👉 Fix: Run "npm run dev" to scan a new QR code.');
        process.exit(1);
    });

    client.on('authenticated', () => {
        logger.info('🔑 Authenticated successfully (Session found).');
    });

    client.on('ready', () => {
        clearTimeout(timeout);
        logger.info('✅ HEALTH CHECK PASSED: WhatsApp is READY and connected.');
        process.exit(0);
    });

    try {
        await client.initialize();
    } catch (error) {
        logger.error('❌ Initialization Error:', error);
        process.exit(1);
    }
}

checkWhatsAppHealth();
