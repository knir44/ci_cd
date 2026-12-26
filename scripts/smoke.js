// Post-deploy check: is the live site up, complete and serving the new version?
// Usage: node scripts/smoke.js <site-url>
import { createLogger } from './logger.js';

const log = createLogger('smoke');
const base = process.argv[2]?.replace(/\/?$/, '/');
const expected = process.env.GITHUB_SHA?.slice(0, 7);
const ATTEMPTS = 30;
const DELAY_MS = 10_000;

if (!base) {
  log.error('usage: node scripts/smoke.js <site-url>');
  process.exit(1);
}

async function get(path) {
  // The query string skips the CDN cache.
  const response = await fetch(`${base}${path}?t=${Date.now()}`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`${path || '/'} returned HTTP ${response.status}`);
  return response.text();
}

async function check() {
  const html = await get('');
  if (!html.includes('id="bill-form"')) throw new Error('page is missing the bill form');
  await get('app.js');
  await get('calc.js');
  const { version } = JSON.parse(await get('version.json'));
  if (expected && version !== expected) throw new Error(`live version is ${version}, expected ${expected}`);
  return version;
}

for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
  try {
    log.info(`passed, ${base} serves version ${await check()}`);
    break;
  } catch (error) {
    log.error(`attempt ${attempt}/${ATTEMPTS}: ${error.message}`);
    if (attempt === ATTEMPTS) process.exitCode = 1;
    else await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  }
}
