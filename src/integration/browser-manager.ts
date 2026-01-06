
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs';

puppeteer.use(StealthPlugin());

export class BrowserManager {
    private userDataDir: string;

    constructor(platform: string) {
        this.userDataDir = path.join(process.cwd(), 'assets', 'sessions', platform);
        if (!fs.existsSync(this.userDataDir)) {
            fs.mkdirSync(this.userDataDir, { recursive: true });
        }
    }

    async getBrowser() {
        logger.info(`🌐 Launching stealth browser for session: ${this.userDataDir}`);
        return await puppeteer.launch({
            headless: false, // Set to true for total automation, false for initial login
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled',
                '--window-size=1280,720'
            ],
            userDataDir: this.userDataDir
        });
    }

    async closeBrowser(browser: any) {
        if (browser) await browser.close();
    }
}
