import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

export class SupremeArchiver {
    private archiveRoot: string;

    constructor() {
        // Targets the user's Desktop for high visibility as requested
        const homeDir = process.env.USERPROFILE || process.env.HOME || 'C:\\Users\\ECY';
        this.archiveRoot = path.join(homeDir, 'Desktop', 'eCy-Supreme-Archive');
    }

    /**
     * Archives a video with structured metadata and folder hierarchy.
     */
    async archive(
        sourcePath: string,
        category: string,
        topic: string,
        metadata: any
    ): Promise<string> {
        try {
            const now = new Date();
            const year = now.getFullYear().toString();
            const month = (now.getMonth() + 1).toString().padStart(2, '0');
            const day = now.getDate().toString().padStart(2, '0');

            // Structure: Desktop/eCy-Supreme-Archive/2025/12/30/1m/Topic-Name/
            const safeTopic = topic.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const targetDir = path.join(this.archiveRoot, year, month, day, category, safeTopic);

            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
            }

            const ext = path.extname(sourcePath);
            const targetFile = path.join(targetDir, `final_render${ext}`);
            const metaFile = path.join(targetDir, 'mission_manifest.json');

            // Copy file to archive (maintain source for pipeline, but secure the copy)
            fs.copyFileSync(sourcePath, targetFile);

            // Write rich accounting metadata
            const manifest = {
                archived_at: now.toISOString(),
                topic,
                category,
                file_size: fs.statSync(targetFile).size,
                ...metadata
            };

            fs.writeFileSync(metaFile, JSON.stringify(manifest, null, 2));

            // UPDATE GLOBAL ACCOUNTING LOG
            const globalLog = path.join(this.archiveRoot, 'accounting_log.md');
            const logEntry = `| ${now.toLocaleString()} | ${topic} | ${category} | [View Video](${metadata.youtube_url}) | \`${targetDir}\` |\n`;

            if (!fs.existsSync(globalLog)) {
                const header = "# 📊 eCy Supreme Content Accounting Log\n\n| Timestamp | Topic | Category | YouTube Link | Local Archive Path |\n|-----------|-------|----------|--------------|--------------------|\n";
                fs.writeFileSync(globalLog, header + logEntry);
            } else {
                fs.appendFileSync(globalLog, logEntry);
            }

            logger.info(`📁 CONTENT ARCHIVED: ${targetDir}`);
            return targetFile;

        } catch (error) {
            logger.error('❌ Archival failed:', error);
            throw error;
        }
    }
}
