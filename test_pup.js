
const puppeteer = require('puppeteer');

(async () => {
    try {
        console.log('Launching test browser...');
        const browser = await puppeteer.launch();
        console.log('Browser launched successfully!');
        await browser.close();
        console.log('Browser closed.');
    } catch (e) {
        console.error('Browser launch failed:', e);
    }
})();
