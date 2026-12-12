const playwright = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dismissStory } from './dismiss-story.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'docs/coordination/screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
      const path = normalize(join(root, rel));
      if (!path.startsWith(root)) { res.writeHead(403); res.end(); return; }
      try {
        const body = await readFile(path.endsWith('/') ? join(path, 'index.html') : path);
        res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
        res.end(body);
      } catch { res.writeHead(404); res.end('missing'); }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function boot(page, path) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'SOUND ON', exact: true }).click();
  await page.locator('button.gsb-play').click();
  return errors;
}

const shots = [
  ['dawn', 'clear', 'day'],
  ['sunset', 'clear', 'sunset'],
  ['night', 'clear', 'night'],
  ['afternoon', 'heavy', 'rain']
];

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(ok ? 'PASS' : 'FAIL', name, detail || '');
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = await boot(page, base + '/tunis/index.html');
  await page.locator('.cast-card').first().click();
  await page.locator('#cast-display-name').fill('Zoufri');
  await page.locator('#cast-start').click();
  await dismissStory(page);
  await page.getByRole('button', { name: 'La Marsa' }).click();
  await page.waitForFunction(() => window.__girviniaClimate && document.querySelector('#scene canvas'));
  for (const [time, weather, label] of shots) {
    await page.evaluate(({ time, weather }) => window.__girviniaClimate.force({ time, weather, blend: 0 }), { time, weather });
    await page.waitForFunction((stamp) => document.querySelector('#scene canvas').dataset.climate === stamp, time + ':' + weather);
    await page.locator('#scene canvas').screenshot({ path: join(outDir, `tunis-marsa-${label}.png`) });
  }
  const frames = await page.evaluate(() => new Promise((resolve) => {
    const samples = [];
    let last = performance.now();
    let n = 0;
    function tick(now) {
      samples.push(now - last);
      last = now;
      n += 1;
      if (n < 30) requestAnimationFrame(tick);
      else resolve(samples);
    }
    requestAnimationFrame(tick);
  }));
  const average = frames.reduce((sum, value) => sum + value, 0) / frames.length;
  record('tunis frame under 32ms', average < 32, average.toFixed(2) + 'ms');
  record('tunis climate console', errors.length === 0, errors.join(' | '));
  await page.evaluate(() => window.__girviniaClimate.force(null));
  const door = await page.locator('#scene canvas').getAttribute('aria-label');
  record('la marsa still playable in heavy weather', /La Marsa/.test(door || ''), door || '');

  const belgrade = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  const belgradeErrors = await boot(belgrade, base + '/arcades/index.html');
  await belgrade.locator('.cast-card').first().click();
  await belgrade.locator('#cast-display-name').fill('Nika');
  await belgrade.locator('#cast-start').click();
  await dismissStory(belgrade);
  await belgrade.keyboard.press('Enter');
  await belgrade.locator('#screen').waitFor();
  await belgrade.waitForFunction(() => window.__girviniaClimate);
  for (const [time, weather, label] of shots) {
    await belgrade.evaluate(({ time, weather }) => window.__girviniaClimate.force({ time, weather, blend: 0 }), { time, weather });
    await belgrade.waitForFunction((stamp) => document.querySelector('#screen').dataset.climate === stamp, time + ':' + weather);
    await belgrade.locator('#screen').screenshot({ path: join(outDir, `belgrade-trg-${label}.png`) });
  }
  record('belgrade climate console', belgradeErrors.length === 0, belgradeErrors.join(' | '));
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const mobileErrors = await boot(mobile, base + '/tunis/index.html');
  await mobile.locator('.cast-card').first().click();
  await mobile.locator('#cast-display-name').fill('Zoufri');
  await mobile.locator('#cast-start').click();
  await dismissStory(mobile);
  await mobile.getByRole('button', { name: 'Sidi B. Said' }).click();
  await mobile.waitForFunction(() => window.__girviniaClimate);
  await mobile.evaluate(() => window.__girviniaClimate.force({ time: 'sunset', weather: 'wind', blend: 0 }));
  await mobile.waitForTimeout(300);
  await mobile.locator('#scene canvas').screenshot({ path: join(outDir, 'tunis-sidi-mobile-sunset.png') });
  record('mobile sidi console', mobileErrors.length === 0, mobileErrors.join(' | '));
} finally {
  await browser.close();
  server.close();
}
const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
if (failed.length) process.exit(1);
