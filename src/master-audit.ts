
import { freeAI } from './ai/free-provider';
import { videoFactory } from './youtube/video-factory';
import { tts } from './ai/tts-provider';
import { socialDispatcher } from './integration/social-dispatcher';
import { MASTER_PROMPTS, ROLES, getSystemPersona } from './ai/master-prompts';
import { logger } from './utils/logger';
import * as fs from 'fs';
import * as path from 'path';

async function runSupremeAudit() {
    logger.info("🛰️ INITIATING FINAL SUPREME SYSTEM AUDIT (GOLDEN PASS)...");

    const results = {
        environment: false,
        brain_logic: false,
        visual_factory: false,
        video_factory: false,
        voice_factory: false,
        global_i18n: false,
        social_dispatcher: false,
        prompt_soul: false
    };

    // 1. Environment Check
    logger.info("📁 Audit 1: Environment Readiness...");
    const requiredEnv = ['GROQ_API_KEY', 'AI_PROVIDER'];
    results.environment = requiredEnv.every(k => !!process.env[k]);
    if (results.environment) logger.info("✅ Core Env: OK");

    // 2. Brain Logic (Groq)
    logger.info("🧠 Audit 2: Brain Neural Pathways...");
    try {
        const res = await freeAI.generateText("Audit Logic Check", 50);
        results.brain_logic = res.text.length > 0;
        if (results.brain_logic) logger.info("✅ Brain: OK");
    } catch (e) { }

    // 3. Visual Factory (Pollinations)
    logger.info("🎨 Audit 3: Visual Perception (Pollinations)...");
    try {
        const img = await freeAI.generateImage("Supreme Audit Logo, minimal");
        results.visual_factory = img.length > 100;
        if (results.visual_factory) logger.info("✅ Visuals: OK");
    } catch (e) { }

    // 4. Video Factory (Pexels / SafetyNet)
    logger.info("🎞️ Audit 4: Kinetic Assembly (FFMPEG)...");
    try {
        // Video check also triggers TTS now!
        const vidPath = await videoFactory.createViralShort("Audit Test", "This is an automated E2E audit video.");
        results.video_factory = fs.existsSync(vidPath);
        if (results.video_factory) logger.info(`✅ Video: OK (${path.basename(vidPath)})`);
    } catch (e) { }

    // 5. Voice Factory (TTS)
    logger.info("🔊 Audit 5: Audio Frequency (Voice)...");
    try {
        const audioPath = await tts.generateSpeech("Audit Voice Check");
        results.voice_factory = fs.existsSync(audioPath);
        if (results.voice_factory) logger.info("✅ Voice: OK");
    } catch (e) { }

    // 6. Global I18n (Turkish)
    logger.info("🇹🇷 Audit 6: Linguistic Diversity (Turkish)...");
    const trPersona = getSystemPersona('STRATEGIST', 'tr');
    results.global_i18n = trPersona.includes('Türkçe');
    if (results.global_i18n) logger.info("✅ I18n: OK");

    // 7. Social Dispatcher
    logger.info("🌐 Audit 7: Network Propagation...");
    try {
        await socialDispatcher.dispatch({ text: "Audit Social Check", platform: 'all' });
        results.social_dispatcher = true;
        logger.info("✅ Social Dispatcher: OK");
    } catch (e) { }

    // 8. Prompt Soul
    logger.info("📜 Audit 8: Soul Integrity...");
    results.prompt_soul = Object.keys(MASTER_PROMPTS).length >= 10;
    if (results.prompt_soul) logger.info("✅ Soul: OK");

    // FINAL REPORT
    logger.info("\n==========================================");
    logger.info("🧪 SUPREME GOLDEN AUDIT REPORT");
    logger.info("==========================================");
    Object.entries(results).forEach(([key, val]) => {
        logger.info(`${val ? '✅' : '❌'} ${key.toUpperCase()}`);
    });
    logger.info("==========================================\n");

    if (Object.values(results).every(v => v)) {
        logger.info("🏆 FINAL SYSTEM STATUS: GOLD MASTER (Sistem Mükemmel)");
    } else {
        logger.warn("⚠️ SYSTEM STATUS: DEGRADED (Check individual pillars)");
    }
}

runSupremeAudit();
