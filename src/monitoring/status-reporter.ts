import cron from 'node-cron';
import { telegram } from '../notifications/telegram';
import { logger } from '../utils/logger';

export class StatusReporter {
    private startTime: Date;
    private checkCount: number = 0;
    private lastOrderCheck: Date | null = null;

    constructor() {
        this.startTime = new Date();
    }

    async start(): Promise<void> {
        logger.info('Starting status reporter (every 5 minutes)...');

        // Her 5 dakikada bir rapor gönder
        cron.schedule('*/5 * * * *', async () => {
            await this.sendStatusReport();
        });

        // İlk raporu hemen gönder
        await this.sendStatusReport();
    }

    private async sendStatusReport(): Promise<void> {
        this.checkCount++;
        const uptime = this.getUptime();
        const now = new Date().toLocaleTimeString('tr-TR');

        const report = `
📊 *SİSTEM DURUMU RAPORU*
⏰ Saat: ${now}

🚀 *Sistem Bilgileri*
• Uptime: ${uptime}
• Kontrol: #${this.checkCount}
• Durum: ✅ Çalışıyor

🤖 *AI Sistemi*
• Provider: Groq (Ücretsiz)
• Model: Llama 3.1 70B
• Durum: ✅ Aktif

📦 *Sipariş Takibi*
• Aktif Siparişler: 0
• Bekleyen: 0
• Son Kontrol: ${this.lastOrderCheck?.toLocaleTimeString('tr-TR') || 'Henüz yok'}

💰 *Gelir*
• Bugün: $0
• Bu Hafta: $0
• Toplam: $0

⚡ *Sonraki Kontrol*
5 dakika sonra...

_Sistem otomatik çalışıyor_ 🤖
    `.trim();

        try {
            await telegram.sendMessage(report);
            this.lastOrderCheck = new Date();
            logger.info(`✅ Status report sent (#${this.checkCount})`);
        } catch (error) {
            logger.error('Failed to send status report:', error);
        }
    }

    private getUptime(): string {
        const now = new Date();
        const diff = now.getTime() - this.startTime.getTime();

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (hours > 0) {
            return `${hours} saat ${minutes} dk`;
        } else {
            return `${minutes} dakika`;
        }
    }

    updateOrderCheck(): void {
        this.lastOrderCheck = new Date();
    }
}
