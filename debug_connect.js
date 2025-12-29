
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log('DEBUG: Script started');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('SUCCESS: QR RECEIVED');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('SUCCESS: Client is ready!');
});

client.on('auth_failure', (msg) => {
    console.error('ERROR: Auth failure', msg);
});

client.on('loading_screen', (percent, message) => {
    console.log('LOADING:', percent, '%', message);
});

client.on('disconnected', (reason) => {
    console.log('DISCONNECTED:', reason);
});

console.log('Initializing client...');
client.initialize().then(() => {
    console.log('Initialize called.');
}).catch(err => {
    console.error('Init failed:', err);
});
