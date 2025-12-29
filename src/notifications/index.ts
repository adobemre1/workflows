import { telegram } from './telegram';
import { whatsapp } from './whatsapp';
import { discord } from './discord';
import { logger } from '../utils/logger';

export class NotificationManager {

    async notifyNewOrder(order: any): Promise<void> {
        logger.info(`📢 Broadcasting new order: ${order.orderId}`);

        // Send to all enabled platforms
        await Promise.all([
            telegram.notifyNewOrder(order),
            whatsapp.notifyNewOrder(order),
            discord.notifyNewOrder(order),
        ]);
    }

    async notifyDelivery(order: any): Promise<void> {
        logger.info(`📢 Broadcasting delivery: ${order.orderId}`);

        await Promise.all([
            telegram.notifyDelivery(order),
        ]);
    }

    async notifyDailyStats(stats: any): Promise<void> {
        logger.info('📢 Broadcasting daily stats');

        await Promise.all([
            telegram.notifyDailyStats(stats),
            discord.notifyDailyStats(stats),
        ]);
    }

    async sendCustomMessage(message: string): Promise<void> {
        await Promise.all([
            telegram.sendMessage(message),
            whatsapp.sendMessage(message),
        ]);
    }
}

// Export singleton
export const notifications = new NotificationManager();
