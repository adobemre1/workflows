import { test, expect } from '@playwright/test';
import { VideoGenerator } from '../src/youtube/video-generator';
import * as fs from 'fs';
import * as path from 'path';

test('video generator creates an actual video file', async () => {
    const generator = new VideoGenerator();
    const outputDir = path.join(__dirname, '../e2e-output');

    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const videoConfig = {
        topic: 'E2E Test',
        title: 'E2E Automated Test Video',
        duration: 3, // Keep it short for testing
        outputPath: path.join(outputDir, `test_video_${Date.now()}.mp4`)
    };

    console.log('Generating test video at:', videoConfig.outputPath);

    // Generate video
    const resultPath = await generator.generateVideo(videoConfig);

    // Verification
    expect(fs.existsSync(resultPath)).toBeTruthy();
    const stats = fs.statSync(resultPath);
    expect(stats.size).toBeGreaterThan(1000); // Should be a valid video file > 1kb
});
