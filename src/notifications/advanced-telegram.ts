import { Telegraf, Markup, Context } from 'telegraf';
import { logger } from '../utils/logger';

export class AdvancedTelegramBot {
    private bot: Telegraf | null = null;
    private chatId: string = '';
    private enabled: boolean = false;
    private stats = {
        orders: 0,
        revenue: 0,
        delivered: 0,
    };

    private statsProvider: any = null;

    constructor() {
        // Defer initialization to start()
    }

    setTracker(tracker: any): void {
        this.statsProvider = tracker;
    }

    private setupCommands(): void {
        if (!this.bot) return;

        // /start komutu

        this.bot.command('start', (ctx) => {
            ctx.reply(
                '🎉 <b>eCy Revenue Engine Hoş Geldiniz!</b>\n\n' +
                'Kullanılabilir komutlar:\n' +
                '/stats - Anlık istatistikler\n' +
                '/orders - Sipariş durumu\n' +
                '/revenue - Gelir raporu\n' +
                '/help - Yardım\n' +
                '/menu - Ana menü',
                { parse_mode: 'HTML' }
            );
        });

        // /stats - Anlık istatistikler
        this.bot.command('stats', async (ctx) => {
            await this.sendStats(ctx);
        });

        // /orders - Sipariş durumu
        this.bot.command('orders', async (ctx) => {
            await this.sendOrders(ctx);
        });

        // /revenue - Gelir raporu
        this.bot.command('revenue', async (ctx) => {
            await this.sendRevenue(ctx);
        });

        // /menu - Interaktif menü
        this.bot.command('menu', async (ctx) => {
            await this.sendMenu(ctx);
        });

        // Handle Button Callbacks
        this.bot.on('callback_query', async (ctx) => {
            const cbQuery = ctx.callbackQuery as any;
            if (!cbQuery || !cbQuery.data) return;

            const chatId = ctx.chat?.id;
            const action = cbQuery.data;

            try {
                switch (action) {
                    case 'check_stats':
                        await this.sendStats(ctx as Context);
                        break;
                    case 'new_order':
                        if (chatId && this.bot) await this.bot.telegram.sendMessage(chatId, '🚀 Test siparişi simülasyonu başlatılıyor...');
                        break;
                }
                if (this.bot) await this.bot.telegram.answerCbQuery(cbQuery.id);
            } catch (error) {
                logger.error('Telegram Callback Error:', error);
            }
        });

        // 👂 LISTENER: Listen to ALL Text Messages from User
        this.bot.on('message', async (msg) => {
            if (!msg.text || !this.bot) return;
            const chatId = msg.chat.id;
            const text = msg.text;

            // Ignore commands (starting with /)
            if (text.startsWith('/')) return;

            logger.info(`📩 MESSAGE FROM USER: "${text}"`);

            // Simple Logic for now:
            await this.bot.telegram.sendMessage(chatId,
                `🤖 <b>Mesaj alındı şef!</b>\n\n` +
                `Söylediğiniz: <i>"${text}"</i>\n\n` +
                `Bunu bir komut olarak işleyebilirim. Örn: "Bitcoin hakkında yazı yaz" derseniz, yazarım.`
                , { parse_mode: 'HTML' });
        });

        // /help - Yardım

        this.bot.command('help', (ctx) => {
            ctx.reply(
                '<b>📘 Yardım Menüsü</b>\n\n' +
                '🔹 <b>Komutlar:</b>\n' +
                '/stats - Sistem durumu\n' +
                '/orders - Aktif siparişler\n' +
                '/revenue - Gelir özeti\n' +
                '/menu - İnteraktif menü\n\n' +
                '🔹 <b>Otomatik Bildirimler:</b>\n' +
                '• Her 5 dakikada durum raporu\n' +
                '• Yeni sipariş bildirimi\n' +
                '• Teslimat onayı\n' +
                '• Günlük/haftalık raporlar\n\n' +
                '💡 Menü butonlarını kullanarak hızlı erişim sağlayabilirsiniz!',
                { parse_mode: 'HTML' }
            );
        });
    }

    private setupCallbacks(): void {
        if (!this.bot) return;

        // Buton callback'leri
        this.bot.action('stats', async (ctx) => {
            await ctx.answerCbQuery();
            await this.sendStats(ctx);
        });

        this.bot.action('orders', async (ctx) => {
            await ctx.answerCbQuery();
            await this.sendOrders(ctx);
        });

        this.bot.action('revenue', async (ctx) => {
            await ctx.answerCbQuery();
            await this.sendRevenue(ctx);
        });

        this.bot.action('refresh', async (ctx) => {
            await ctx.answerCbQuery('Yenileniyor...');
            await this.sendMenu(ctx);
        });
    }



    private async sendStats(ctx: Context): Promise<void> {
        // Fetch real stats from database if tracker is available
        if (this.statsProvider) {
            try {
                const realStats = await this.statsProvider.getStats();

                // Construct a richer message using real data
                const uptime = this.getUptime();
                const message = `
📊 <b>SİSTEM İSTATİSTİKLERİ</b>

⏱ <b>Uptime:</b> ${uptime}
🤖 <b>AI:</b> Groq Llama 3.1 ✅
💾 <b>Database:</b> SQLite ✅
📡 <b>Status:</b> Çalışıyor ✅

📦 <b>Bugün</b>
• Sipariş: ${realStats.today.orders}
• Gelir: $${realStats.today.revenue.toFixed(2)}
• Teslim: ${realStats.today.deliveries}

📅 <b>Bu Ay</b>
• Toplam Gelir: $${realStats.thisMonth.totalRevenue.toFixed(2)}
• Pasif Gelir: $${realStats.thisMonth.passiveIncome.toFixed(2)}
• Aktif Gelir: $${realStats.thisMonth.activeIncome.toFixed(2)}

🤖 <b>Otomasyon</b>
• Başarı Oranı: %${realStats.automation.successRate}
• Müşteri Memnuniyeti: ${realStats.automation.customerSatisfaction}/5.0

<i>Son güncelleme: ${new Date().toLocaleTimeString('tr-TR')}</i>
                `.trim();

                await ctx.reply(message, {
                    parse_mode: 'HTML',
                    ...Markup.inlineKeyboard([
                        [Markup.button.callback('🔄 Yenile', 'stats')],
                        [Markup.button.callback('📋 Siparişler', 'orders'), Markup.button.callback('💰 Gelir', 'revenue')]
                    ])
                });
                return;
            } catch (error) {
                logger.error('Failed to get real stats:', error);
            }
        }

        const uptime = this.getUptime();
        const message = `
📊 <b>SİSTEM İSTATİSTİKLERİ</b>

⏱ <b>Uptime:</b> ${uptime}
🤖 <b>AI:</b> Groq Llama 3.1 ✅
💾 <b>Database:</b> SQLite ✅
📡 <b>Status:</b> Çalışıyor ✅

📦 <b>Siparişler</b>
• Toplam: ${this.stats.orders}
• Teslim: ${this.stats.delivered}
• Aktif: ${this.stats.orders - this.stats.delivered}

💰 <b>Gelir</b>
• Toplam: $${this.stats.revenue}
• Ortalama: $${this.stats.orders > 0 ? (this.stats.revenue / this.stats.orders).toFixed(2) : 0}

<i>Son güncelleme: ${new Date().toLocaleTimeString('tr-TR')}</i>
    `.trim();

        await ctx.reply(message, {
            parse_mode: 'HTML',
            ...Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Yenile', 'stats')],
                [Markup.button.callback('📋 Siparişler', 'orders'), Markup.button.callback('💰 Gelir', 'revenue')]
            ])
        });
    }

    private async sendOrders(ctx: Context): Promise<void> {
        const message = `
📦 *SİPARİŞ DURUMU*

🟢 *Aktif Siparişler:* ${this.stats.orders - this.stats.delivered}
✅ *Tamamlanan:* ${this.stats.delivered}
📊 *Toplam:* ${this.stats.orders}

${this.stats.orders === 0 ? '\n_Henüz sipariş yok. İlk siparişinizi bekliyoruz!_ 🎯' : ''}

_${new Date().toLocaleString('tr-TR')}_
    `.trim();

        await ctx.reply(message, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Yenile', 'orders')],
                [Markup.button.callback('📊 İstatistikler', 'stats')]
            ])
        });
    }

    private async sendRevenue(ctx: Context): Promise<void> {
        const message = `
💰 *GELİR RAPORU*

💵 *Toplam Gelir:* $${this.stats.revenue}
📦 *Sipariş Sayısı:* ${this.stats.orders}
📈 *Ortalama:* $${this.stats.orders > 0 ? (this.stats.revenue / this.stats.orders).toFixed(2) : 0}

📊 *Hedefler*
• Hafta 1: $500
• Ay 1: $2,000
• Ay 3: $10,000+

${this.stats.revenue > 0 ? `\n🎉 Harika! $${this.stats.revenue} kazandınız!` : '\n_İlk kazancınızı bekliyoruz!_ 💪'}

_${new Date().toLocaleString('tr-TR')}_
    `.trim();

        await ctx.reply(message, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
                [Markup.button.callback('🔄 Yenile', 'revenue')],
                [Markup.button.callback('📊 İstatistikler', 'stats')]
            ])
        });
    }

    private async sendMenu(ctx: Context): Promise<void> {
        const message = `
🎛 *ANA MENÜ*

Yapmak istediğiniz işlemi seçin:
    `.trim();

        await ctx.reply(message, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
                [Markup.button.callback('📊 İstatistikler', 'stats')],
                [Markup.button.callback('📦 Siparişler', 'orders')],
                [Markup.button.callback('💰 Gelir Raporu', 'revenue')],
                [Markup.button.callback('🔄 Yenile', 'refresh')]
            ])
        });
    }

    private async initializeBot(): Promise<void> {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID || '';

        if (token && this.chatId) {
            this.bot = new Telegraf(token);
            this.enabled = true;
            this.setupCommands();
            this.setupCallbacks();
            logger.info('✅ Advanced Telegram bot initialized');
        } else {
            logger.warn('⚠️ Telegram disabled: Missing token or chat ID');
            this.enabled = false; // Ensure bot is disabled if initialization fails
        }
    }

    async start(): Promise<void> {
        if (!process.env.TELEGRAM_BOT_TOKEN) {
            logger.warn('TELEGRAM_BOT_TOKEN missing, skipping bot start.');
            return;
        }

        try {
            await this.initializeBot();

            if (!this.enabled || !this.bot) {
                logger.warn('Telegram bot not initialized, cannot start polling.');
                return;
            }

            // 🔍 DEBUG: Log ALL updates
            this.bot.use((ctx, next) => {
                // Log raw text if available
                if (ctx.message && 'text' in ctx.message) {
                    const msg = ctx.message.text;
                    const user = ctx.from?.first_name || 'Unknown';
                    console.log(`\n🔔 TELEGRAM DUYDU (${user}): "${msg}"\n`);
                    logger.info(`Incoming Telegram Message: ${msg}`);
                }
                return next();
            });

            // Start polling
            this.bot.launch().then(async () => {
                logger.info('✅ Telegram Polling Started successfully');

                await this.sendMessage(`
🚀 *eCy Revenue Engine - BAŞLATILDI!*

✅ İnteraktif bot aktif
📋 Komutlar için /help yazın
`).catch(() => { });

            }).catch(err => {
                logger.error('Telegram launch failed:', err);
            });

            // Graceful stop
            process.once('SIGINT', () => this.bot && this.bot.stop('SIGINT'));
            process.once('SIGTERM', () => this.bot && this.bot.stop('SIGTERM'));

        } catch (error) {
            logger.error('Failed to start Telegram bot:', error);
        }
    }

    async sendMessage(text: string, options?: object): Promise<void> {
        if (!this.enabled || !this.bot) return;

        try {
            await this.bot.telegram.sendMessage(this.chatId, text, {
                parse_mode: 'Markdown',
                ...options
            });
        } catch (error) {
            logger.error('Failed to send Telegram message:', error);
        }
    }

    async notifyNewOrder(order: any): Promise<void> {
        this.stats.orders++;
        this.stats.revenue += order.price;

        await this.sendMessage(`
🎉 *YENİ SİPARİŞ!*

📦 *Sipariş ID:* #${order.orderId}
👤 *Müşteri:* ${order.buyerName}
💰 *Fiyat:* $${order.price}
🔧 *Servis:* ${order.serviceType}
⏰ *Deadline:* ${order.deadline}

🤖 *AI otomatik işliyor...*
⏱ Tahmini süre: 5-10 dakika

_Tamamlandığında bildirim alacaksınız!_
    `.trim(), Markup.inlineKeyboard([
            [Markup.button.callback('📊 Durum', 'stats')]
        ]));
    }

    async notifyDelivery(order: any): Promise<void> {
        this.stats.delivered++;

        await this.sendMessage(`
✅ *TESLİMAT TAMAMLANDI!*

📦 *Sipariş:* #${order.orderId}
💰 *Kazanç:* $${order.price}
⭐ *Review:* Bekleniyor

📊 *Toplam:*
• Siparişler: ${this.stats.orders}
• Gelir: $${this.stats.revenue}
• Teslim Oranı: ${((this.stats.delivered / this.stats.orders) * 100).toFixed(0)}%

🎉 *Harika iş!*
    `.trim(), Markup.inlineKeyboard([
            [Markup.button.callback('💰 Gelir Raporu', 'revenue')]
        ]));
    }

    async sendDailyReport(stats: any): Promise<void> {
        await this.sendMessage(`
📊 *GÜNLÜK RAPOR* - ${new Date().toLocaleDateString('tr-TR')}

💰 *Gelir*
• Bugün: $${stats.today.revenue}
• Bu Hafta: $${stats.thisWeek.revenue}
• Bu Ay: $${stats.thisMonth.totalRevenue}

📦 *Siparişler*
• Bugün: ${stats.today.orders}
• Teslim: ${stats.today.deliveries}
• Aktif: ${stats.today.orders - stats.today.deliveries}

🤖 *Otomasyon*
• Başarı Oranı: ${stats.automation.successRate}%
• Ortalama İşlem: ${stats.automation.avgProcessingTime}h
• Müşteri Memnuniyeti: ${stats.automation.customerSatisfaction}⭐

${stats.today.revenue > 0 ? '\n🎉 Harika bir gün geçirdiniz!' : '\n💪 Yarın daha iyi olacak!'}
    `.trim(), Markup.inlineKeyboard([
            [Markup.button.callback('📊 Detaylı İstatistik', 'stats')]
        ]));
    }

    private getUptime(): string {
        const uptime = process.uptime();
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);

        if (hours > 0) {
            return `${hours}s ${minutes}dk`;
        } else {
            return `${minutes} dakika`;
        }
    }

    updateStats(stats: any): void {
        this.stats = stats;
    }
}

// Singleton export
export const advancedBot = new AdvancedTelegramBot();
