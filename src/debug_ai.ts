import dotenv from 'dotenv';
dotenv.config();

import Groq from 'groq-sdk';
import { logger } from './utils/logger';

async function testGroq() {
    console.log('--- STARTING GROQ DEBUG ---');
    console.log('API KEY Length:', process.env.GROQ_API_KEY ? process.env.GROQ_API_KEY.length : 'MISSING');

    if (!process.env.GROQ_API_KEY) {
        console.error('❌ GROQ_API_KEY is missing');
        return;
    }

    const groq = new Groq({
        apiKey: process.env.GROQ_API_KEY
    });

    try {
        console.log('Attempting request to model: llama-3.3-70b-versatile');
        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: 'Say "Hello World"' }],
            max_tokens: 10
        });

        console.log('✅ SUCCESS!');
        console.log('Response:', response.choices[0].message.content);
    } catch (error: any) {
        console.error('❌ FAILED');
        console.error('Error Name:', error.name);
        console.error('Error Message:', error.message);
        if (error.error) {
            console.error('API Error Details:', JSON.stringify(error.error, null, 2));
        }
    }
    console.log('--- END GROQ DEBUG ---');
}

testGroq();
