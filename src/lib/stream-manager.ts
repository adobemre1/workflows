
import fs from 'fs/promises';
import path from 'path';

/**
 * V9 ZERO WASTE MANAGER
 * Enforces "Scorched Earth" protocol: Assets are liabilities.
 * Delete them the moment they generate value.
 */
export class StreamManager {
    private static instance: StreamManager;
    private garbageCollectionQueue: string[] = [];

    private constructor() { }

    public static getInstance(): StreamManager {
        if (!StreamManager.instance) {
            StreamManager.instance = new StreamManager();
        }
        return StreamManager.instance;
    }

    /**
     * Registers a file for immediate destruction after use.
     * @param filePath Absolute path to the file
     */
    public register(filePath: string) {
        this.garbageCollectionQueue.push(filePath);
        console.log(`[♻️ MEMORY] Registered for purge: ${path.basename(filePath)}`);
    }

    /**
     * Immediately deletes a specific file.
     * @param filePath Absolute path
     */
    public async nuke(filePath: string) {
        try {
            await fs.unlink(filePath);
            console.log(`[🔥 SCORCHED EARTH] Deleted: ${path.basename(filePath)}`);
            // Remove from queue if present to avoid double delete
            this.garbageCollectionQueue = this.garbageCollectionQueue.filter(p => p !== filePath);
        } catch (error) {
            console.warn(`[⚠️ FAIL] Could not nuke ${path.basename(filePath)}:`, error);
        }
    }

    /**
     * Cleans up all registered temporary files.
     * Call this after a cycle completes or fails.
     */
    public async purgeAll() {
        if (this.garbageCollectionQueue.length === 0) return;

        console.log(`[🧹 PURGE] Cleaning ${this.garbageCollectionQueue.length} temp files...`);
        const promises = this.garbageCollectionQueue.map(filePath => this.nuke(filePath));
        await Promise.allSettled(promises);
        this.garbageCollectionQueue = [];
        console.log(`[✨ CLEAN] Workspace zeroed.`);
    }
}

export const streamManager = StreamManager.getInstance();
