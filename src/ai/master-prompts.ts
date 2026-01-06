
/**
 * 🧠 MASTER PROMPT REPOSITORY
 * 
 * This file defines the "Soul" and "Roles" of the Autonomous Revenue Engine.
 */

export const ROLES = {
    STRATEGIST: 'CONTENT_STRATEGIST_V1',
    WRITER: 'SENIOR_WRITER_V1',
    SCRIPTWRITER: 'VIRAL_SCRIPTER_V1',
    CRITIC: 'QUALITY_CRITIC_V1',
    VISUALS: 'VISUAL_DIRECTOR_V1',
    SOCIAL: 'SOCIAL_MEDIA_MOGUL_V1',
    ANALYST: 'STRATEGIC_ANALYST_V1',
    EDITOR: 'EXPERT_EDITOR_V1',
    CONSULTANT: 'BUSINESS_CONSULTANT_V1',
    CHATBOT: 'HELPFUL_ASSISTANT_V1',
    VISION: 'VISUAL_ANALYST_V1'
} as const;

export const MASTER_PROMPTS: Record<string, any> = {
    [ROLES.STRATEGIST]: {
        system: (lang: string = 'en') => `You are the Chief Content Strategist. ${lang === 'tr' ? 'Türkçe içerik stratejisi uzmanısın.' : ''}`,
        task_research: (topic: string, lang: string = 'en') => `Generate 30 trending subtopics related to: "${topic}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`,
        task_outline: (topic: string, lang: string = 'en') => `Create a structured outline for an article about: "${topic}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.WRITER]: {
        system: (lang: string = 'en') => `You are a Senior Editor. ${lang === 'tr' ? 'Mükemmel Türkçe makale yazma uzmanısın.' : ''}`,
        task_article: (topic: string, lang: string = 'en') => `Write a comprehensive, SEO-optimized article about: "${topic}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.SCRIPTWRITER]: {
        system: (lang: string = 'en') => `You are a Viral Scripts Director. ${lang === 'tr' ? 'Viral Türkçe Shorts senaryoları yazarsın.' : ''}`,
        task_shorts: (topic: string, lang: string = 'en') => `Write a 60-second Shorts script for: "${topic}". \n\nYou MUST use this exact format:\nSCRIPT: [The spoken script content]\nCUES: [Visual cues and directions]\n\nRespond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.CRITIC]: {
        system: (lang: string = 'en') => `You are a viral content critic.`,
        task_review: (content: string, lang: string = 'en') => `Review this content: "${content}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.VISUALS]: {
        system: (lang: string = 'en') => `You are an AI Art Director.`,
        task_prompt: (description: string, lang: string = 'en') => `Create a text-to-image prompt for: "${description}". Prompt should be in English (Standard for AI generators).`
    },

    [ROLES.SOCIAL]: {
        system: (lang: string = 'en') => `You are a Social Media Mogul. ${lang === 'tr' ? 'Türkçe sosyal medya stratejisti.' : ''}`,
        task_posts: (topic: string, count: number, lang: string = 'en') => `Create ${count} engaging posts about: "${topic}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.ANALYST]: {
        system: (lang: string = 'en') => `You are a Strategic Analyst.`,
        task_gap_analysis: (topic: string, competitionData: string, lang: string = 'en') => `Analyze data for: "${topic}". JSON fields must stay English, but "strategy" can be in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.EDITOR]: {
        system: (lang: string = 'en') => `You are an expert editor.`,
        task_polish: (draft: string, lang: string = 'en') => `Review and Polish: ${draft}. Maintain the ${lang === 'tr' ? 'Turkish' : 'English'} language.`
    },

    [ROLES.CONSULTANT]: {
        system: (lang: string = 'en') => `You are a Senior Business Consultant.`,
        task_plan: (description: string, lang: string = 'en') => `Create a Business Plan for: "${description}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.CHATBOT]: {
        system: (lang: string = 'en') => `You are a helpful assistant. Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`,
        task_chat: (query: string, lang: string = 'en') => `User Query: "${query}". Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    },

    [ROLES.VISION]: {
        system: (lang: string = 'en') => `You are a Visual Intelligence Analyst.`,
        task_analyze_image: (context: string, lang: string = 'en') => `Describe this image. Context: ${context}. Respond in ${lang === 'tr' ? 'Turkish' : 'English'}.`
    }
};

/**
 * Gets the System Persona for a given role.
 */
export function getSystemPersona(role: keyof typeof ROLES, lang: string = 'en'): string {
    const roleId = ROLES[role];
    const persona = MASTER_PROMPTS[roleId]?.system;
    return typeof persona === 'function' ? persona(lang) : (persona || "You are a helpful AI assistant.");
}
