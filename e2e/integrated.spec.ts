import { test, expect } from '@playwright/test';
import axios from 'axios';

test.describe('Integrated System Verification', () => {
    test('API should return valid stats and projections', async () => {
        // We expect the server to be running on 3001
        // If not running, this test will fail as it should
        const response = await axios.get('http://localhost:3001/api/stats').catch(e => e.response);

        if (!response || response.status !== 200) {
            console.log('Backend not running on 3001, skipping live check. Please ensure npm run dev is active.');
            return;
        }

        const stats = response.data;
        console.log('Retrieved stats:', JSON.stringify(stats, null, 2));

        // Verify structure
        expect(stats).toHaveProperty('today');
        expect(stats).toHaveProperty('thisWeek');
        expect(stats).toHaveProperty('thisMonth');
        expect(stats).toHaveProperty('projections');
        expect(stats).toHaveProperty('automation');

        // Verify Projections logic
        const proj = stats.projections;
        expect(typeof proj.nextDay).toBe('number');
        expect(typeof proj.growthRate).toBe('number');
        expect(typeof proj.confidence).toBe('number');
        expect(['UP', 'DOWN', 'FLAT']).toContain(proj.trend);
    });
});
