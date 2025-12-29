import fetch from 'node-fetch';
import { logger } from '../utils/logger';

export class DiscordNotifier {
    private webhookUrl: string = '';
    private enabled: boolean = false;

    constructor() {
        this.webhookUrl = process.env.DISCORD_WEBHOOK_URL || '';
        this.enabled = !!this.webhookUrl;

        if (this.enabled) {
            logger.info('✅ Discord notifications enabled');
        } else {
            logger.info('ℹ️  Discord disabled');
        }
    }

    async sendMessage(content: string, embed?: any): Promise<void> {
        if (!this.enabled) return;

        try {
            await fetch(this.webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content,
                    embeds: embed ? [embed] : undefined,
                }),
            });
        } catch (error) {
            logger.error('Discord send failed:', error);
        }
    }

    async notifyNewOrder(order: any): Promise<void> {
        await this.sendMessage('', {
            title: '🎉 YENİ SİPARİŞ!',
            color: 0x00ff00,
            fields: [
                { name: 'Sipariş ID', value: order.orderId, inline: true },
                { name: 'Fiyat', value: `$${order.price}`, inline: true },
                { name: 'Müşteri', value: order.buyerName },
                { name: 'Servis', value: order.serviceType },
            ],
            footer: { text: '🤖 AI otomatik işliyor...' },
            timestamp: new Date().toISOString(),
        });
    }

    async notifyDailyStats(stats: any): Promise<void> {
        await this.sendMessage('', {
            title: '📊 GÜNLÜK RAPOR',
            color: 0x0099ff,
            fields: [
                { name: '💰 Bugün', value: `$${stats.today.revenue}`, inline: true },
                { name: '📦 Siparişler', value: `${stats.today.orders}`, inline: true },
                { name: '📈 Bu Hafta', value: `$${stats.thisWeek.revenue}` },
                { name: '🎯 Bu Ay', value: `$${stats.thisMonth.totalRevenue}` },
            ],
            timestamp: new Date().toISOString(),
        });
    }
}

// Singleton
export const discord = new DiscordNotifier();
