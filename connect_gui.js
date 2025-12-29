
const { Client, LocalAuth } = require('whatsapp-web.js');

console.log('===================================================');
console.log('🚀 GÖRSEL TARAYICI BAŞLATILIYOR...');
console.log('Lütfen açılacak olan Chrome penceresindeki QR kodunu okutun.');
console.log('===================================================');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: false, // TARAYICIYI GÖSTER
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('✅ QR Kodu ekranda hazır! Lütfen telefondan okutun.');
});

client.on('ready', () => {
    console.log('🎉 BAŞARILI! WhatsApp Botu Bağlandı.');
    console.log('Artık bu pencereyi kapatabilirsiniz (minimize edin).');
});

client.on('authenticated', () => {
    console.log('🔐 Doğrulama Başarılı.');
});

client.initialize();
