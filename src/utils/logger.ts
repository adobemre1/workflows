import pino from 'pino';

const pinoLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport: {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
        },
    }
});

export const recentLogs: any[] = [];

function addLog(level: string, message: string, args?: any) {
    const entry = {
        timestamp: new Date().toISOString(),
        level,
        message: args ? `${message} ${JSON.stringify(args)}` : message
    };
    recentLogs.unshift(entry);
    if (recentLogs.length > 50) recentLogs.pop();
}

export const logger = {
    info: (msg: string, ...args: any[]) => {
        pinoLogger.info(msg, ...args);
        addLog('info', msg, args.length ? args : undefined);
    },
    error: (msg: string | Error | any, ...args: any[]) => {
        pinoLogger.error(msg, ...args);
        addLog('error', typeof msg === 'object' ? msg.message || JSON.stringify(msg) : msg, args.length ? args : undefined);
    },
    warn: (msg: string, ...args: any[]) => {
        pinoLogger.warn(msg, ...args);
        addLog('warn', msg, args.length ? args : undefined);
    },
    debug: (msg: string, ...args: any[]) => {
        pinoLogger.debug(msg, ...args);
        // addLog('debug', msg); // Optional: skip debug for dashboard
    }
};
