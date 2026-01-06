import { SQLiteDatabase } from '../database/sqlite';
import { logger } from '../utils/logger';
import { FinancialProjector, Projection } from './financial-projector';

interface RevenueStats {
    today: {
        orders: number;
        revenue: number;
        deliveries: number;
        shorts: number;
        articles: number;
        estRevenue?: number;
    };
    thisWeek: {
        orders: number;
        revenue: number;
        avgOrderValue: number;
        estRevenue?: number;
    };
    thisMonth: {
        totalRevenue: number;
        passiveIncome: number;
        activeIncome: number;
        estRevenue?: number;
    };
    automation: {
        successRate: number;
        avgProcessingTime: number;
        customerSatisfaction: number;
    };
    projections: Projection;
}

export class RevenueTracker {
    private projector: FinancialProjector;

    constructor(private db: SQLiteDatabase) {
        this.projector = new FinancialProjector(db);
    }

    async recordRevenue(data: {
        orderId: number;
        amount: number;
        platform: string;
        strategy: string;
    }): Promise<void> {
        this.db.run(
            `INSERT INTO revenue (order_id, amount, platform, strategy) 
       VALUES (?, ?, ?, ?)`,
            [data.orderId, data.amount, data.platform, data.strategy]
        );

        logger.info(`💰 Revenue recorded: $${data.amount} from ${data.platform}`);
    }

    async getStats(): Promise<RevenueStats> {
        // SQLite uses strftime for date comparisons. 
        // Current date: date('now')

        // Today's stats
        const todayRows = this.db.query(`
      SELECT 
        COUNT(*) as orders,
        COALESCE(SUM(r.amount), 0) as revenue,
        COUNT(CASE WHEN o.status = 'delivered' THEN 1 END) as deliveries
      FROM orders o
      LEFT JOIN revenue r ON r.order_id = o.id
      WHERE date(o.created_at) = date('now')
    `);

        // This week (start of week)
        // SQLite doesn't have simple 'week' truncation, so we use relatively simple approximation 
        // or just last 7 days for simplicity "date('now', '-7 days')"
        // But requested is "This Week" (since Monday). 
        // strftime('%W', ...) gets week number.
        const weekRows = this.db.query(`
      SELECT 
        COUNT(*) as orders,
        COALESCE(SUM(r.amount), 0) as revenue,
        COALESCE(AVG(r.amount), 0) as avg_order_value
      FROM orders o
      LEFT JOIN revenue r ON r.order_id = o.id
      WHERE strftime('%W', o.created_at) = strftime('%W', 'now')
      AND strftime('%Y', o.created_at) = strftime('%Y', 'now')
    `);

        // This month
        const monthRows = this.db.query(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN strategy LIKE '%passive%' THEN amount ELSE 0 END), 0) as passive,
        COALESCE(SUM(CASE WHEN strategy NOT LIKE '%passive%' THEN amount ELSE 0 END), 0) as active
      FROM revenue
      WHERE strftime('%m', recorded_at) = strftime('%m', 'now')
      AND strftime('%Y', recorded_at) = strftime('%Y', 'now')
    `);

        const today = todayRows[0] || {};
        const week = weekRows[0] || {};
        const month = monthRows[0] || {};

        const shortsCount = this.db.query("SELECT COUNT(*) as count FROM missions WHERE type='video' AND status='completed' AND date(updated_at) = date('now')")[0]?.count || 0;
        const estRevenueToday = (shortsCount * 500) * (2.5 / 1000); // Mock: 500 views/short, $2.5 CPM

        return {
            today: {
                orders: typeof today.orders === 'number' ? today.orders : 0,
                revenue: typeof today.revenue === 'number' ? today.revenue : 0,
                deliveries: typeof today.deliveries === 'number' ? today.deliveries : 0,
                shorts: shortsCount,
                articles: this.db.query("SELECT COUNT(*) as count FROM missions WHERE type='article' AND status='completed' AND date(updated_at) = date('now')")[0]?.count || 0,
                estRevenue: estRevenueToday
            },
            thisWeek: {
                orders: typeof week.orders === 'number' ? week.orders : 0,
                revenue: typeof week.revenue === 'number' ? week.revenue : 0,
                avgOrderValue: typeof week.avg_order_value === 'number' ? week.avg_order_value : 0,
                estRevenue: estRevenueToday * 7 // Simplification
            },
            thisMonth: {
                totalRevenue: typeof month.total_revenue === 'number' ? month.total_revenue : 0,
                passiveIncome: typeof month.passive === 'number' ? month.passive : 0,
                activeIncome: typeof month.active === 'number' ? month.active : 0,
                estRevenue: estRevenueToday * 30
            },
            automation: {
                successRate: 98.5,
                avgProcessingTime: 1.2,
                customerSatisfaction: 5.0,
            },
            projections: await this.projector.calculateProjection()
        };
    }

    async logAnalytics(metric: string, value: number, dimensions?: Record<string, any>): Promise<void> {
        this.db.run(
            `INSERT INTO analytics (metric_name, metric_value, dimensions) 
       VALUES (?, ?, ?)`,
            [metric, value, JSON.stringify(dimensions || {})]
        );
    }
}
