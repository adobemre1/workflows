import { test, expect } from '@playwright/test';
import { VideoGenerator } from '../src/youtube/video-generator';
import { ShortsConverter } from '../src/youtube/shorts-converter';
import * as fs from 'fs';
import * as path from 'path';

test('shorts converter correctly processes video to vertical format', async () => {
    const generator = new VideoGenerator();
    const converter = new ShortsConverter();
    const outputDir = path.join(__dirname, '../e2e-output');

    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    // 1. Generate a source video first
    const sourcePath = await generator.generatePlaceholder(3); // 3 seconds
    expect(fs.existsSync(sourcePath)).toBeTruthy();

    // 2. Convert to shorts
    console.log('Converting to shorts:', sourcePath);
    const shortsPath = await converter.convertToVertical(sourcePath);

    // 3. Verify output
    expect(fs.existsSync(shortsPath)).toBeTruthy();
    const stats = fs.statSync(shortsPath);
    expect(stats.size).toBeGreaterThan(0);
});
