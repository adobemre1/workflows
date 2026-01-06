
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';
import dotenv from 'dotenv';
import { promisify } from 'util';
import stream from 'stream';

dotenv.config();

const finished = promisify(stream.finished);

export class PexelsClient {
    private apiKey: string | undefined;
    private baseUrl = 'https://api.pexels.com/videos';

    constructor() {
        this.apiKey = process.env.PEXELS_API_KEY;
        if (!this.apiKey) {
            logger.warn("⚠️ PEXELS_API_KEY missing. Automation Engine will use Safety Net fallback.");
        }
    }

    /**
     * Search and download the best match video for a topic.
     * Returns the local file path.
     */
    async downloadBestMatch(query: string, durationMin: number = 10): Promise<string | null> {
        // Try API if key exists
        if (this.apiKey) {
            logger.info(`🎞️ Pexels: Searching for "${query}"...`);
            try {
                const searchUrl = `${this.baseUrl}/search?query=${encodeURIComponent(query)}&per_page=5&orientation=portrait`;
                const response = await axios.get(searchUrl, { headers: { Authorization: this.apiKey } });

                if (response.data && response.data.videos.length > 0) {
                    const bestVideo = response.data.videos.find((v: any) => v.duration >= durationMin) || response.data.videos[0];
                    const videoFile = bestVideo.video_files.find((f: any) => f.quality === 'hd' && f.width < 2000) || bestVideo.video_files[0];
                    return await this.processDownload(videoFile.link, query, bestVideo.id);
                }
            } catch (error: any) {
                logger.error(`❌ Pexels Search Failed: ${error.message}`);
                // Proceed to Safety Net
            }
        }

        // Safety Net Fallback
        return await this.downloadSafetyNet(query);
    }

    /**
     * Downloads a safety net video (Public Domain / CC0) so the system NEVER fails.
     */
    private async downloadSafetyNet(topic: string): Promise<string> {
        logger.info("🛡️ Initiating Safety Net Protocol (Fallback Video)...");
        // Using a reliable Google Cloud Sample Video
        const safetyUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

        return await this.processDownload(safetyUrl, "safety_net_fallback", "0000");
    }

    private async processDownload(url: string, prefix: string, id: string | number): Promise<string> {
        const outputDir = path.join(__dirname, '../../assets/stock');
        if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

        const validName = prefix.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const localPath = path.join(outputDir, `stock_${validName}_${id}.mp4`);

        if (fs.existsSync(localPath)) {
            logger.info(`✅ Cache Hit: ${localPath}`);
            return localPath;
        }

        logger.info(`⬇️ Downloading Video Asset (${id})...`);
        try {
            await this.downloadFile(url, localPath);
            logger.info("✅ Download complete.");
            return localPath;
        } catch (e) {
            logger.error(`❌ Download failed: ${e}`);
            throw e;
        }
    }

    private async downloadFile(url: string, outputPath: string): Promise<void> {
        const writer = fs.createWriteStream(outputPath);
        return axios({
            method: 'get',
            url: url,
            responseType: 'stream',
        }).then(response => {
            response.data.pipe(writer);
            return finished(writer);
        });
    }
}

export const pexels = new PexelsClient();
