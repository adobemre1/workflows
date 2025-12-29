
import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { logger } from '../utils/logger';
import { advancedBot } from './advanced-telegram';
import { freeAI } from '../ai/free-provider';

export class WhatsAppBridge {
    public client: Client;
    private isReady = false;

    constructor() {
        this.client = new Client({
            authStrategy: new LocalAuth(),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.setupListeners();
    }

    private setupListeners() {
        this.client.on('qr', (qr) => {
            logger.info('📱 WhatsApp QR Kodu Oluşturuldu! Lütfen telefondan taratın:');
            qrcode.generate(qr, { small: true });

            // Send QR prompt to Telegram too if possible
            if (advancedBot) {
                advancedBot.sendMessage('📱 <b>WhatsApp Bağlantısı:</b> Terminalde QR kodu belirdi. Lütfen taratın.');
            }
        });

        this.client.on('ready', async () => {
            this.isReady = true;
            logger.info('✅ WhatsApp Client is READY!');
            if (advancedBot) {
                await advancedBot.sendMessage('✅ <b>WhatsApp Entegre Edildi!</b> Artık iki taraflı çalışıyoruz.');
            }
        });

        this.client.on('message', async (msg) => {
            const contact = await msg.getContact();
            const senderName = contact.pushname || contact.number;
            const text = msg.body;

            logger.info(`💬 WhatsApp Message from ${senderName}: ${text}`);

            // 1. Forward to Telegram
            if (advancedBot) {
                await advancedBot.sendMessage(`💬 <b>WA (${senderName}):</b> ${text}`);
            }

            // 2. AI INTERACTION (Mini-ChatGPT)
            // If message starts with "AI" or "Bot", answer it.
            if (text.toLowerCase().startsWith('ai ') || text.toLowerCase().startsWith('bot ')) {
                const prompt = text.replace(/^(ai|bot)\s+/i, '');
                msg.reply('🤔 Düşünüyorum...');

                try {
                    const aiResponse = await freeAI.generateBlogPost(prompt); // Using blog gen implies long text, let's use a simpler method if avail
                    // Just triggering text gen, reusing existing method logic for now
                    msg.reply(aiResponse);
                } catch (e) {
                    msg.reply('⚠️ Beynim yandı, cevap veremedim.');
                }
            }
        });
    }

    async start() {
        logger.info('🔄 Starting WhatsApp Bridge...');
        await this.client.initialize();
    }
}

export const whatsappBridge = new WhatsAppBridge();
