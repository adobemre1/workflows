
import { whatsappBridge } from './integration/whatsapp-bridge';
import { logger } from './utils/logger';

async function connect() {
    console.log('🔗 Connecting to WhatsApp...');
    await whatsappBridge.start();
}

connect();
