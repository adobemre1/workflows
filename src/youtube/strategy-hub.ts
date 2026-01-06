import { logger } from '../utils/logger';

export interface StrategyConfig {
    targetResolution: string;
    targetAspectRatio: number; // width/height
    primeWindows: number[]; // Hours in 0-23
    highRetentionRules: string[];
}

export const YouTubeStrategyHub = {
    '1m': {
        targetResolution: '1080x1920',
        targetAspectRatio: 9 / 16,
        primeWindows: [6, 12, 18, 0], // Every 6 hours for Shorts reach
        highRetentionRules: ['Fast cuts (< 2s)', 'Neon yellow subtitles', 'Start with outcome']
    },
    '3m': {
        targetResolution: '1920x1080',
        targetAspectRatio: 16 / 9,
        primeWindows: [18, 19, 20, 21], // Afternoon-Evening Peak
        highRetentionRules: ['Chapter markers', 'B-Roll every 5s', 'Mid-roll hook at 1:30']
    },
    '10m': {
        targetResolution: '1920x1080',
        targetAspectRatio: 16 / 9,
        primeWindows: [16, 23], // Global Prime Time (EST/GMT Bridge)
        highRetentionRules: ['Loopable ending', 'Comment stimulation at 5:00', 'Complex story arc']
    }
};

export class YouTubeScheduler {
    static getDelayUntilNextWindow(type: '1m' | '3m' | '10m'): number {
        const targetDate = this.getNextWindowDate(type);
        return targetDate.getTime() - Date.now();
    }

    /**
     * Returns the Date of the next optimal window.
     */
    static getNextWindowDate(type: '1m' | '3m' | '10m'): Date {
        const strategy = YouTubeStrategyHub[type];
        const now = new Date();
        const currentHour = now.getHours();

        // Sort windows and find next one
        const sortedWindows = [...strategy.primeWindows].sort((a, b) => a - b);
        const nextHour = sortedWindows.find(h => h > currentHour) ?? sortedWindows[0];

        let targetDate = new Date();
        targetDate.setHours(nextHour, 0, 0, 0);

        // If next window is today but hour passed, or if it's the first window of the day
        if (nextHour <= currentHour) {
            targetDate.setDate(targetDate.getDate() + 1);
        }

        logger.info(`📅 Scheduler: Next window for ${type} is at ${targetDate.toLocaleString()}`);
        return targetDate;
    }
}
