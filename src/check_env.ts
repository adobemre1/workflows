import dotenv from 'dotenv';
dotenv.config();

console.log('--- ENV CHECK ---');
console.log('GROQ_API_KEY:', process.env.GROQ_API_KEY ? 'EXISTS' : 'MISSING');
console.log('HUGGINGFACE_TOKEN:', process.env.HUGGINGFACE_TOKEN ? 'EXISTS' : 'MISSING');
console.log('TELEGRAM_BOT_TOKEN:', process.env.TELEGRAM_BOT_TOKEN ? 'EXISTS' : 'MISSING');
console.log('TELEGRAM_CHAT_ID:', process.env.TELEGRAM_CHAT_ID ? 'EXISTS' : 'MISSING');
console.log('AI_PROVIDER:', process.env.AI_PROVIDER || 'NOT SET');
console.log('-----------------');
