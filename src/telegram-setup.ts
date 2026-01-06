import dotenv from 'dotenv';
import { Telegraf } from 'telegraf';

dotenv.config();

async function getChatId() {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token) {
        console.error('❌ TELEGRAM_BOT_TOKEN not found in .env');
        process.exit(1);
    }

    console.log('\n🤖 Telegram Bot Setup Helper\n');
    console.log('Bot Username: @ecy_agent_crm_bot');
    console.log('Token: ' + token.substring(0, 20) + '...\n');

    console.log('📱 ADIM 1: Bot\'u başlat');
    console.log('   https://t.me/ecy_agent_crm_bot');
    console.log('   Bot\'a /start gönder\n');

    console.log('📡 ADIM 2: Chat ID\'yi al');
    const updatesUrl = `https://api.telegram.org/bot${token}/getUpdates`;
    console.log('   Bu URL\'i browser\'da aç:');
    console.log('   ' + updatesUrl + '\n');

    console.log('🔍 ADIM 3: Chat ID\'yi bul');
    console.log('   "chat":{"id": XXXXXX kısmındaki sayıyı kopyala\n');

    console.log('⚙️  ADIM 4: .env dosyasını güncelle');
    console.log('   TELEGRAM_CHAT_ID=XXXXXX (kopyaladığın ID)\n');

    // Try to get updates automatically
    console.log('🔄 Otomatik kontrol ediliyor...\n');

    try {
        const response = await fetch(updatesUrl);
        const data = await response.json();

        if (data.result && data.result.length > 0) {
            const lastUpdate = data.result[data.result.length - 1];
            // Support various update types: message, channel_post, my_chat_member, etc.
            const chat = lastUpdate.message?.chat ||
                lastUpdate.channel_post?.chat ||
                lastUpdate.my_chat_member?.chat ||
                lastUpdate.edited_message?.chat;

            const chatId = chat?.id;

            if (chatId) {
                console.log('✅ Chat ID bulundu!');
                console.log('   Chat ID: ' + chatId);
                console.log('   Tip: ' + (chat.type || 'unknown'));
                console.log('\n   .env dosyasına ekleyin:');
                console.log('   TELEGRAM_CHAT_ID=' + chatId + '\n');
            } else {
                console.log('ℹ️  Henüz mesaj yok. Bot\'a /start gönderin.\n');
            }
        } else {
            console.log('ℹ️  Henüz güncelleme yok. Bot\'a /start gönderin.\n');
        }
    } catch (error) {
        console.log('⚠️  Otomatik kontrol başarısız. Manuel olarak URL\'i açın.\n');
    }

    console.log('🚀 Hazır olunca: npm run dev\n');
}

getChatId().catch(console.error);
