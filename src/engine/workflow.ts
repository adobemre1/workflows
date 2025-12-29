
import { logger } from '../utils/logger';

/**
 * Generic Workflow Step Interface
 * TInput: What this step needs per item
 * TOutput: What this step produces
 */
export interface WorkflowStep<TInput, TOutput> {
    name: string;
    execute(input: TInput): Promise<TOutput>;
}

/**
 * The Automation Engine
 * Runs steps in sequence with strict typing and error handling.
 */
export class WorkflowEngine<TContext> {
    private steps: WorkflowStep<any, any>[] = [];
    private context: TContext;

    constructor(initialContext: TContext) {
        this.context = initialContext;
    }

    addStep<TIn, TOut>(step: WorkflowStep<TIn, TOut>) {
        this.steps.push(step);
        return this;
    }

    async run(): Promise<TContext> {
        logger.info('⚙️ Workflow Started...');

        let currentData = this.context;

        for (const step of this.steps) {
            try {
                logger.info(`👉 Step: ${step.name}`);
                const result = await step.execute(currentData);

                // Merge result back into context if it's an object
                if (typeof result === 'object' && result !== null) {
                    currentData = { ...currentData, ...result };
                }
            } catch (error) {
                logger.error(`❌ Step Failed: ${step.name}`, error);
                throw error; // Stop workflow on error
            }
        }

        logger.info('✅ Workflow Completed Successfully.');
        return currentData;
    }
}
