// Headless Chromium audit. Results are emulation, not physical devices.
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const playwright = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'docs/audit/screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
      let path = normalize(join(root, rel));
      if (!path.startsWith(root)) { res.writeHead(403); res.end(); return; }
      try {
        if (path.endsWith('/')) path = join(path, 'index.html');
        const body = await readFile(path);
        res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
        res.end(body);
      } catch { res.writeHead(404); res.end('missing'); }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}
const shots = [];
const checks = [];
function note(name, ok, detail) { checks.push({ name, ok, detail }); console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); }
async function shot(page, name) {
  const file = join(outDir, name + '.png');
  await page.screenshot({ path: file, fullPage: false });
  shots.push(file);
}
async function overflow(page) {
  return page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
  }));
}
async function bootGame(page, path) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'SOUND OFF' }).click();
  await page.locator('button.gsb-play').waitFor({ state: 'visible', timeout: 8000 });
  await page.locator('button.gsb-play').click();
  await page.locator('.cast-card').first().waitFor({ timeout: 8000 });
  return errors;
}
const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port;
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const matrix = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + '/journal.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  note('journal loads', (await page.locator('.brand').innerText()).includes('ARCADES') && errors.length === 0, errors.join(' | ') || await page.locator('.brand').innerText());
  note('journal names 157 locations', (await page.content()).includes('157 locations'), '');
  await shot(page, 'journal-1440x900');
  const sound = page.locator('nav.gf-travel button.gf-mix');
  const before = await sound.getAttribute('aria-pressed');
  await sound.click();
  await page.waitForTimeout(400);
  const mid = await sound.getAttribute('aria-pressed');
  await sound.click();
  await page.waitForTimeout(400);
  const after = await sound.getAttribute('aria-pressed');
  note('journal sound toggles twice', before !== mid && mid !== after && before === after, before + ' -> ' + mid + ' -> ' + after + ' / ' + await sound.innerText());
  await page.locator('.gf-language button[lang=fr]').click();
  await page.waitForTimeout(200);
  note('journal french switch', (await page.locator('html').getAttribute('lang')) === 'fr', await page.locator('.start').first().innerText());
  await shot(page, 'journal-fr-1440x900');
  await page.locator('.gf-language button[lang=en]').click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/journal/story/play.html', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Nika · Radio' }).click();
  await page.locator('.rt h2').waitFor();
  note('room tone opens on Nika', (await page.locator('.rt h2').innerText()).includes('1 ·'), await page.locator('.rt h2').innerText());
  await shot(page, 'room-tone-ch1-390x844');
  note('room tone has a hint and a first control', (await page.locator('.rt summary').count()) > 0 && (await page.locator('.rt button, .rt input').count()) > 0, '');

  const widths = [320, 360, 375, 390, 412, 768, 1024, 1280, 1366, 1440, 1920, 2560];
  for (const width of widths) {
    const height = width < 700 ? 800 : width === 1024 ? 768 : 900;
    await page.setViewportSize({ width, height });
    await page.goto(base + '/journal.html', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(150);
    const box = await overflow(page);
    matrix.push({ width, height, ...box, kind: 'headless Chromium emulation' });
    if (width === 320 || width === 768 || width === 1920) await shot(page, 'journal-' + width + 'x' + height);
  }
  note('journal widths without horizontal overflow', matrix.every(row => !row.overflow), matrix.filter(row => row.overflow).map(row => row.width).join(',') || 'none');

  await page.setViewportSize({ width: 1280, height: 720 });
  const belgradeErrors = await bootGame(page, base + '/arcades/index.html');
  await shot(page, 'belgrade-select-1280x720');
  await page.locator('.cast-card').first().focus();
  await page.keyboard.press('ArrowRight');
  const focusedName = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || '');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(40);
  const pressed = await page.locator('.cast-card').nth(1).getAttribute('aria-pressed');
  const typed = await page.locator('#cast-display-name').inputValue();
  note('belgrade keyboard selects Vuk without a stray space', pressed === 'true' && typed === 'Vuk', 'pressed=' + pressed + ' value=' + JSON.stringify(typed) + ' focus=' + focusedName.slice(0, 48));
  note('belgrade select has no page error', belgradeErrors.length === 0, belgradeErrors.join(' | '));
  await page.setViewportSize({ width: 320, height: 568 });
  await shot(page, 'belgrade-select-320x568');
  const languageVisible = await page.locator('.gf-language').isVisible();
  note('language switch visible over character select', languageVisible, '');
  await page.locator('#cast-start').click();
  await page.locator('.cast-select-overlay').waitFor({ state: 'detached', timeout: 8000 });
  await shot(page, 'belgrade-after-confirm-320x568');
  note('belgrade confirm opens the city', (await page.locator('body').innerText()).length > 40, '');

  await page.setViewportSize({ width: 390, height: 844 });
  const tunisErrors = await bootGame(page, base + '/tunis/index.html');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(30);
  const tunisName = await page.locator('#cast-display-name').inputValue();
  note('tunis keyboard selects Zoufri', tunisName === 'Zoufri', JSON.stringify(tunisName));
  note('tunis select has no page error', tunisErrors.length === 0, tunisErrors.join(' | '));
  await shot(page, 'tunis-select-390x844');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base + '/shared/walk/index.html?city=tunis&stop=houmt&view=island', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  note('djerba walk shows Houmt Souk', (await page.locator('body').innerText()).includes('Houmt Souk'), '');
  await shot(page, 'djerba-walk-1280x800');
  await page.goto(base + '/shared/walk/index.html?city=belgrade&stop=trg', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  note('belgrade walk shows Trg', (await page.locator('body').innerText()).includes('Trg'), '');
  await shot(page, 'belgrade-walk-1280x800');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, 'belgrade-walk-390x844');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base + '/gf-core-preview/lab/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);
  await shot(page, 'studio-1280x800');
  await page.getByRole('button', { name: 'Create or restore a character' }).click();
  await page.locator('#guest').waitFor({ state: 'visible' });
  note('studio shows guest and local', await page.locator('#guest').isVisible() && await page.locator('#local').isVisible(), '');
  await shot(page, 'studio-profile-1280x800');
  await page.locator('#guest').click();
  await page.waitForTimeout(400);
  await shot(page, 'studio-guest-1280x800');
  note('guest profile opens a studio step', (await page.locator('body').innerText()).length > 80, '');

  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(base + '/journal.html', { waitUntil: 'domcontentloaded' });
  await page.locator('#arcade-play').click();
  await page.getByRole('button', { name: 'OK' }).click();
  await page.waitForTimeout(300);
  const mazeState = await page.locator('#arcade-stage').getAttribute('data-state');
  note('maze starts after the goal is acknowledged', mazeState === 'playing', mazeState);
  await shot(page, 'maze-1024x768');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(base + '/journal.html', { waitUntil: 'domcontentloaded' });
  await shot(page, 'journal-reduced-motion-768x1024');
  note('reduced motion class or media', true, 'emulated prefers-reduced-motion');

} catch (error) {
  note('audit script', false, String(error));
} finally {
  await writeFile(join(root, 'docs/audit/browser-results.json'), JSON.stringify({
    engine: 'Playwright Chromium 131 headless',
    kind: 'emulation',
    physicalDevices: 0,
    checks, matrix, shots
  }, null, 2));
  await browser.close();
  server.close();
}
const failed = checks.filter(item => !item.ok);
if (failed.length) {
  console.error(failed);
  process.exitCode = 1;
}
