
const { execSync } = require('child_process');
const ffmpegPath = require('ffmpeg-static');
const fs = require('fs');

console.log(`🔍 Testing FFmpeg at: ${ffmpegPath}`);
console.log(`📂 Exists on disk: ${fs.existsSync(ffmpegPath)}`);

try {
    const version = execSync(`"${ffmpegPath}" -version`).toString();
    console.log('✅ FFmpeg is executable!');
    console.log(version.split('\n')[0]);
} catch (error) {
    console.error('🚨 FFmpeg execution FAILED!');
    console.error(error.message);
}
