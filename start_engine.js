
// start_engine.js - Robust Launcher (Hybrid Mode)
require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { exec } = require('child_process');

console.log('🛸 eCy ENGINE BAŞLATILIYOR (V2 - DEBUG MODU)...');

const waClient = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

waClient.on('ready', () => {
    console.log('✅ WA: WhatsApp Bağlandı!');
    console.log('✅ WA: Dinleme Modu Aktif (Kendi mesajlarınız dahil).');

    // Core sistem
    startCoreSystem();
});

// CRITICAL FIX: 'message_create' dinleyerek KENDİ yazdığınız mesajları da yakalarız.
waClient.on('message_create', async (msg) => {
    try {
        const text = msg.body;
        // console.log('DEBUG: Mesaj görüldü:', text); // Çok fazla log olmaması için kapalı, gerekirse açın

        // Sadece "AI " ile başlayan mesajlara cevap ver
        if (text.toLowerCase().startsWith('ai ')) {
            console.log('📩 AI Komutu ALINDI:', text);
            console.log('🤔 Yapay Zeka Düşünüyor...');

            const prompt = text.replace(/^ai\s+/i, '');

            runAI(prompt, (response) => {
                console.log('📤 AI Cevap Veriyor...');
                msg.reply(response);
            });
        }
    } catch (error) {
        console.error('WA Hatası:', error);
    }
});

waClient.initialize();

// Helper to run TS parts
function startCoreSystem() {
    console.log('🚀 Ana Sistem (Telegram/Medium) Başlatılıyor...');
    const child = exec('npx tsx src/auto_pilot_core.ts');

    // Hata ayıklama için çıktıları yönlendir
    child.stdout.on('data', (data) => console.log(`[CORE] ${data.trim()}`));
    child.stderr.on('data', (data) => console.error(`[CORE-ERR] ${data.trim()}`));
}

// Helper for AI
function runAI(prompt, callback) {
    // Tırnak işaretlerini kaç (Escape)
    const safePrompt = prompt.replace(/"/g, '\\"');
    const cmd = `npx tsx src/ai_cli.ts "${safePrompt}"`;

    exec(cmd, (error, stdout, stderr) => {
        if (error) {
            console.error('❌ AI CLI Hatası:', stderr);
            callback('⚠️ Üzgünüm, şu an beynim yandı. (Teknik Hata)');
            return;
        }
        callback(stdout.trim());
    });
}
