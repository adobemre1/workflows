import dotenv from 'dotenv';
import { Telegraf } from 'telegraf';

dotenv.config();

async function testTelegram() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
        console.error('❌ Token veya Chat ID bulunamadı!');
        process.exit(1);
    }

    console.log('\n🧪 Telegram Bot Test Ediliyor...\n');
    console.log('Bot: @ecy_agent_crm_bot');
    console.log('Chat ID: ' + chatId);

    try {
        const bot = new Telegraf(token);

        // Test message
        await bot.telegram.sendMessage(chatId, `
🎉 *eCy Revenue Engine - Test Mesajı*

✅ Telegram entegrasyonu başarılı!
🤖 Bot aktif ve çalışıyor
💰 Artık her sipariş geldiğinde bildirim alacaksınız!

*Bildirim Tipleri:*
📦 Yeni sipariş
✅ Teslimat tamamlandı
📊 Günlük gelir raporu

*Sistem durumu:* HAZIR 🚀
    `.trim(), {
            parse_mode: 'Markdown'
        });

        console.log('\n✅ Test mesajı gönderildi!');
        console.log('📱 Telegram\'ınızı kontrol edin\n');
        console.log('🚀 Sistem başlatmak için: npm run dev\n');

    } catch (error: any) {
        console.error('\n❌ Hata:', error.message);
        console.error('Token veya Chat ID kontrol edin\n');
    }
}

testTelegram();
