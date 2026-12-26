// Minimal linter: syntax check for every JS file, and no debugging leftovers in src/.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createLogger } from './logger.js';

const log = createLogger('lint');
const files = ['src', 'scripts', 'test'].flatMap((dir) =>
  readdirSync(dir).filter((name) => name.endsWith('.js')).map((name) => join(dir, name)),
);
let problems = 0;

for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    log.error(`syntax error in ${file}\n${error.stderr}`);
    problems++;
  }

  if (!file.startsWith('src')) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
    if (/\bdebugger\b|console\.log/.test(line)) {
      log.error(`${file}:${index + 1} remove debugger / console.log`);
      problems++;
    }
  });
}

if (problems) {
  log.error(`failed with ${problems} problem(s)`);
  process.exit(1);
}
log.info(`passed, ${files.length} files checked`);
