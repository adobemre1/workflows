import { SQLiteDatabase } from '../database/sqlite';
import { logger } from '../utils/logger';

export interface Projection {
    nextDay: number;
    weekProjection: number;
    monthProjection: number;
    growthRate: number; // Slope
    confidence: number; // R-Squared
    trend: 'UP' | 'DOWN' | 'FLAT';
}

export class FinancialProjector {
    private db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    /**
     * Calculates revenue projections using Linear Regression (Least Squares)
     */
    async calculateProjection(): Promise<Projection> {
        // 1. Fetch Daily Revenue Data (Last 30 Days)
        const rows = this.db.query<{ date: string, total: number }>(`
            SELECT 
                date(created_at) as date, 
                SUM(amount) as total 
            FROM revenue 
            WHERE created_at >= date('now', '-30 days')
            GROUP BY date(created_at)
            ORDER BY date(created_at) ASC
        `);

        if (rows.length < 2) {
            return this.getEmptyProjection();
        }

        // 2. Prepare Data Points (x = day index, y = revenue)
        const n = rows.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

        const yValues = rows.map(r => r.total);
        const xValues = Array.from({ length: n }, (_, i) => i + 1); // 1, 2, 3...

        for (let i = 0; i < n; i++) {
            sumX += xValues[i];
            sumY += yValues[i];
            sumXY += xValues[i] * yValues[i];
            sumXX += xValues[i] * xValues[i];
        }

        // 3. Calculate Slope (m) and Intercept (b)
        // y = mx + b
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        // 4. Calculate R-Squared (Confidence)
        const yMean = sumY / n;
        let ssTot = 0, ssRes = 0;
        for (let i = 0; i < n; i++) {
            const yPred = slope * xValues[i] + intercept;
            ssTot += Math.pow(yValues[i] - yMean, 2);
            ssRes += Math.pow(yValues[i] - yPred, 2);
        }
        const rSquared = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);

        // 5. Projections
        const nextDayIndex = n + 1;
        const nextDayRevenue = Math.max(0, slope * nextDayIndex + intercept);
        const weekProjection = Math.max(0, nextDayRevenue * 7 + (slope * 7 * 3.5)); // Integrate slope over 7 days

        return {
            nextDay: Number(nextDayRevenue.toFixed(2)),
            weekProjection: Number((nextDayRevenue * 7).toFixed(2)), // Simplified for UI
            monthProjection: Number((nextDayRevenue * 30).toFixed(2)),
            growthRate: Number(slope.toFixed(4)),
            confidence: Number((rSquared * 100).toFixed(1)),
            trend: slope > 0 ? 'UP' : slope < 0 ? 'DOWN' : 'FLAT'
        };
    }

    private getEmptyProjection(): Projection {
        return {
            nextDay: 0,
            weekProjection: 0,
            monthProjection: 0,
            growthRate: 0,
            confidence: 0,
            trend: 'FLAT'
        };
    }
}
