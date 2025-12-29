
import dotenv from 'dotenv';
// Load environment variables for this subprocess
dotenv.config();

import { freeAI } from './ai/free-provider';

// Simple CLI wrapper for AI
const prompt = process.argv[2];
if (!prompt) {
    console.log('No prompt provided');
    process.exit(1);
}

(async () => {
    try {
        const result = await freeAI.generateBlogPost(prompt); // Reusing this for long text, or create chat method
        console.log(result);
    } catch (e) {
        console.error('AI Error:', e);
        process.exit(1);
    }
})();
