import * as googleTTS from 'google-tts-api';
import * as fs from 'fs';
import * as path from 'path';
import fetch from 'node-fetch';
import { logger } from '../utils/logger';

export class VoiceoverGenerator {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(__dirname, '../../output/youtube/voiceovers');
        this.ensureDirectories();
    }

    private ensureDirectories() {
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Generates an MP3 voiceover from text.
     */
    async generate(text: string, language: string = 'en'): Promise<string> {
        try {
            logger.info('🗣️  Generating AI Voiceover segment...');

            // Handle long text by getting multiple URLs (google-tts-api limit is 200 chars)
            const results = googleTTS.getAllAudioUrls(text, {
                lang: language,
                slow: false,
                host: 'https://translate.google.com',
            });

            const outputPath = path.join(this.outputDir, `vo_${Date.now()}.mp3`);
            const fileStream = fs.createWriteStream(outputPath);

            for (const result of results) {
                const response = await fetch(result.url);
                if (!response.ok) throw new Error(`TTS Fetch failed: ${response.statusText}`);

                await new Promise((resolve, reject) => {
                    response.body.pipe(fileStream, { end: false });
                    response.body.on('error', reject);
                    response.body.on('end', resolve);
                });
            }

            fileStream.end();
            logger.info(`✅ Voiceover Ready: ${outputPath}`);
            return outputPath;

        } catch (error) {
            logger.error('❌ Voiceover generation failed:', error);
            throw error;
        }
    }
}
