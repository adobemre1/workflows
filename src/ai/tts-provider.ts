
import * as googleTTS from 'google-tts-api';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

export class TTSProvider {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(__dirname, '../../assets/audio');
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Generates an MP3 file from text using Google TTS (Free).
     * Returns the absolute path to the generated file.
     */
    async generateSpeech(text: string, lang: string = 'en'): Promise<string> {
        logger.info(`🗣️ Generating speech (${lang}): "${text.substring(0, 30)}..."`);

        try {
            // Google TTS has a 200 char limit per request for the free API. 
            // We take the first 200 chars for the viral hook.
            const cleanText = text.substring(0, 200).replace(/[^\x00-\x7F]/g, '');
            const url = googleTTS.getAudioUrl(cleanText, {
                lang: lang,
                slow: false,
                host: 'https://translate.google.com',
            });

            const fileName = `voice_${Date.now()}.mp3`;
            const filePath = path.join(this.outputDir, fileName);

            const response = await axios({
                method: 'get',
                url: url,
                responseType: 'stream',
            });

            const writer = fs.createWriteStream(filePath);
            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', () => {
                    logger.info(`✅ Speech generated: ${filePath}`);
                    resolve(filePath);
                });
                writer.on('error', reject);
            });

        } catch (error: any) {
            logger.error(`❌ TTS Failed: ${error.message}`);
            throw error;
        }
    }
}

export const tts = new TTSProvider();
