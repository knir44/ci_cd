// Writes every message to the console and to logs/pipeline.log.
import { appendFileSync, mkdirSync } from 'node:fs';

const LOG_FILE = 'logs/pipeline.log';
mkdirSync('logs', { recursive: true });

export function createLogger(step) {
  const write = (level, message) => {
    const line = `${new Date().toISOString()} | ${level.padEnd(5)} | ${step.padEnd(5)} | ${message}`;
    console.log(line);
    appendFileSync(LOG_FILE, `${line}\n`);
  };
  return {
    info: (message) => write('INFO', message),
    error: (message) => write('ERROR', message),
  };
}
