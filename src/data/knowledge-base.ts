
import * as fs from 'fs/promises';
import * as path from 'path';

export interface ViralWord {
    word: string;
    score: number;
}

export interface Template {
    strategy_name: string;
    template: string;
}

export class KnowledgeBase {
    private viralWords: ViralWord[] = [];
    private templates: Template[] = [];

    async load(): Promise<void> {
        try {
            const externalPath = path.join(process.cwd(), 'src', 'data', 'external');

            // Load Viral Words
            this.viralWords = JSON.parse(await fs.readFile(path.join(externalPath, 'viral_words.json'), 'utf-8'));

            // Load Templates
            this.templates = JSON.parse(await fs.readFile(path.join(externalPath, 'proven_templates.json'), 'utf-8'));

            console.log(`🧠 KnowledgeBase: Loaded ${this.viralWords.length} viral triggers and ${this.templates.length} templates.`);
        } catch (error) {
            console.error('Failed to load external knowledge:', error);
        }
    }

    getHookForKeyword(keyword: string): string {
        return this.getSmartTitle(keyword);
    }

    getSmartTitle(keyword: string): string {
        if (this.templates.length === 0) return `${keyword}: What You Need to Know`;

        // Pick a random proven template
        const tmpl = this.templates[Math.floor(Math.random() * this.templates.length)];
        let title = tmpl.template.replace('{keyword}', keyword);

        // Inject a viral word if not present
        const needsBoost = Math.random() > 0.5;
        if (needsBoost && this.viralWords.length > 0) {
            const booster = this.viralWords[Math.floor(Math.random() * this.viralWords.length)].word;
            title = `${booster}: ${title}`;
        }

        return title;
    }
}

export const knowledgeBase = new KnowledgeBase();
