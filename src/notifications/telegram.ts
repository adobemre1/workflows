import { Telegraf } from 'telegraf';
import { logger } from '../utils/logger';

export class TelegramNotifier {
    private bot: Telegraf | null = null;
    private chatId: string;
    private enabled: boolean = false;

    constructor() {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID || '';

        if (token && this.chatId) {
            this.bot = new Telegraf(token);
            this.enabled = true;
            logger.info('✅ Telegram notifications enabled');
        } else {
            logger.info('ℹ️  Telegram disabled (no token/chatId)');
        }
    }

    async sendMessage(message: string): Promise<void> {
        if (!this.enabled || !this.bot) return;

        try {
            await this.bot.telegram.sendMessage(this.chatId, message, {
                parse_mode: 'Markdown'
            });
        } catch (error) {
            logger.error('Telegram send failed:', error);
        }
    }

    async notifyNewOrder(order: any): Promise<void> {
        const message = `
🎉 *YENİ SİPARİŞ!*

📦 Sipariş ID: ${order.orderId}
👤 Müşteri: ${order.buyerName}
💰 Fiyat: $${order.price}
🔧 Servis: ${order.serviceType}
⏰ Deadline: ${order.deadline}

🤖 AI otomatik işliyor...
    `.trim();

        await this.sendMessage(message);
    }

    async notifyDelivery(order: any): Promise<void> {
        const message = `
✅ *TESLİMAT TAMAMLANDI!*

📦 Sipariş: ${order.orderId}
💰 Kazanç: $${order.price}
⭐ Review bekleniyor...
    `.trim();

        await this.sendMessage(message);
    }

    async notifyDailyStats(stats: any): Promise<void> {
        const message = `
📊 *GÜNLÜK RAPOR*

💰 Bugün: $${stats.today.revenue}
📦 Siparişler: ${stats.today.orders}
✅ Teslimler: ${stats.today.deliveries}

📈 Bu Hafta: $${stats.thisWeek.revenue}
🎯 Bu Ay: $${stats.thisMonth.totalRevenue}

🤖 Otomasyon: ${stats.automation.successRate}%
    `.trim();

        await this.sendMessage(message);
    }
}

// Singleton export
export const telegram = new TelegramNotifier();
