import { Client } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { logger } from '../utils/logger';

export class WhatsAppNotifier {
    private client: Client | null = null;
    private ready: boolean = false;
    private recipientNumber: string = '';

    constructor() {
        if (process.env.WHATSAPP_ENABLED === 'true') {
            this.initialize();
        } else {
            logger.info('ℹ️  WhatsApp disabled');
        }
    }

    private async initialize(): Promise<void> {
        logger.info('Initializing WhatsApp...');

        this.client = new Client({
            puppeteer: {
                headless: true,
                args: ['--no-sandbox'],
            }
        });

        // QR Code for first-time login
        this.client.on('qr', (qr) => {
            logger.info('WhatsApp QR Code:');
            qrcode.generate(qr, { small: true });
            console.log('\n📱 Scan this QR code with WhatsApp to login\n');
        });

        this.client.on('ready', () => {
            this.ready = true;
            logger.info('✅ WhatsApp ready!');
        });

        this.client.on('authenticated', () => {
            logger.info('✅ WhatsApp authenticated');
        });

        await this.client.initialize();
    }

    async sendMessage(message: string, number?: string): Promise<void> {
        if (!this.ready || !this.client) return;

        const recipient = number || this.recipientNumber;
        if (!recipient) {
            logger.warn('No WhatsApp recipient configured');
            return;
        }

        try {
            const chatId = `${recipient}@c.us`;
            await this.client.sendMessage(chatId, message);
            logger.info('WhatsApp message sent');
        } catch (error) {
            logger.error('WhatsApp send failed:', error);
        }
    }

    async notifyNewOrder(order: any): Promise<void> {
        const message = `
🎉 YENİ SİPARİŞ!

Sipariş: ${order.orderId}
Müşteri: ${order.buyerName}
Fiyat: $${order.price}
Servis: ${order.serviceType}

🤖 AI otomatik işliyor...
    `.trim();

        await this.sendMessage(message);
    }
}

// Singleton export
export const whatsapp = new WhatsAppNotifier();
