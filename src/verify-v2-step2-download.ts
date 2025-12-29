
import { YouTubeSEOAgent } from './youtube/seo-agent';
import { YouTubeDownloader } from './youtube/downloader';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function verifyStep2() {
    logger.info('🧪 STEP 2: VERIFYING SEO-TARGETED DOWNLOAD...');
    const seo = new YouTubeSEOAgent();
    const downloader = new YouTubeDownloader();

    const topic = "life hacks 2025";

    try {
        // 1. Get SEO Package
        const metadata = await seo.generateViralPackage(topic);
        logger.info(`🎯 Targeted Search Query: "${metadata.keywords[0]}"`);

        // 2. Search using the BEST keyword from SEO research
        const searchQuery = metadata.keywords[0] + " creative commons";
        const files = await downloader.searchAndDownload(searchQuery, 1);

        if (files.length > 0 && fs.existsSync(files[0])) {
            logger.info(`✅ STEP 2 PASSED: Downloaded SEO-targeted content: ${path.basename(files[0])}`);
        } else {
            throw new Error("No file downloaded for SEO-targeted query.");
        }
    } catch (error) {
        logger.error('❌ STEP 2 FAILED:', error);
        process.exit(1);
    }
}

verifyStep2();
