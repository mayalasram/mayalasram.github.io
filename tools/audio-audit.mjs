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
      if (!path.startsWith(root)) {
        res.writeHead(403);
        res.end();
        return;
      }
      try {
        const body = await readFile(path.endsWith('/') ? join(path, 'index.html') : path);
        res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end('missing');
      }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function boot(page, path, soundLabel) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.addInitScript(() => {
    const contexts = [];
    const Orig = window.AudioContext;
    window.AudioContext = function AudioContext(options) {
      const ctx = new Orig(options);
      contexts.push(ctx);
      return ctx;
    };
    window.AudioContext.prototype = Orig.prototype;
    window.__audioContexts = contexts;
  });
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: soundLabel, exact: true }).click();
  await page.locator('button.gsb-play').waitFor({ state: 'visible', timeout: 8000 });
  await page.locator('button.gsb-play').click();
  return errors;
}

async function enterTunis(page, soundLabel) {
  const errors = await boot(page, base + '/tunis/index.html', soundLabel);
  await page.locator('.cast-card').first().click();
  await page.locator('#cast-display-name').fill('Zoufri');
  await page.locator('#cast-start').click();
  await dismissStory(page);
  await page.getByRole('button', { name: 'Gammarth' }).click();
  await page.locator('canvas').first().waitFor();
  return errors;
}

async function enterBelgrade(page, soundLabel) {
  const errors = await boot(page, base + '/arcades/index.html', soundLabel);
  await page.locator('.cast-card').first().click();
  await page.locator('#cast-display-name').fill('Nika');
  await page.locator('#cast-start').click();
  await dismissStory(page);
  await page.keyboard.press('Enter');
  await page.locator('#screen').waitFor();
  return errors;
}

function countContexts(page) {
  return page.evaluate(() => window.__audioContexts.length);
}

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  if (!ok) console.error('FAIL', name, detail);
  else console.log('PASS', name);
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = await enterTunis(page, 'SOUND ON');
  record('tunis console', errors.length === 0, errors.join(' | '));
  record('tunis one context after consent', (await countContexts(page)) === 1, String(await countContexts(page)));
  await page.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.state === 'running' && snap.targets.ambience > 0.2 && snap.gains.ambience > 0.2;
  });
  const first = await page.evaluate(() => window.__girviniaAudio());
  record('tunis ambience audible', first.bed && first.gains.ambience > 0.2, JSON.stringify(first.gains));
  record('tunis stereo destination', first.channels >= 2, String(first.channels));
  await page.evaluate(() => {
    const slider = document.querySelector('#vol-ambience');
    slider.value = '0.35';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#sound-toggle').click();
  await page.locator('#sound-toggle').click();
  await page.locator('#sound-toggle').click();
  await page.locator('#sound-toggle').click();
  await page.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.gains.ambience > 0.2;
  });
  const toggled = await page.evaluate(() => ({
    snap: window.__girviniaAudio(),
    slider: document.querySelector('#vol-ambience').value,
    contexts: window.__audioContexts.length
  }));
  record('tunis OFF ON OFF ON restores bed', toggled.snap.allowSound && toggled.snap.bed && toggled.snap.targets.ambience > 0.2 && toggled.snap.label === 'Sound: on', toggled.snap.label);
  record('tunis volume slider preserved', toggled.slider === '0.35' && Math.abs(toggled.snap.volumes.ambience - 0.35) < 0.001, toggled.slider);
  record('tunis still one context', toggled.contexts === 1, String(toggled.contexts));
  await page.locator('#sound-toggle').click();
  await page.locator('#world-map-button').click();
  await page.getByRole('button', { name: 'La Marsa' }).click();
  await page.locator('#sound-toggle').click();
  await page.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.allowSound && snap.bed && String(snap.url).includes('la-marsa') && snap.targets.ambience > 0.2;
  });
  record('tunis district change then ON', true, await page.evaluate(() => window.__girviniaAudio().url));
  await page.screenshot({ path: join(outDir, 'tunis-la-marsa.png') });
  await page.locator('#world-map-button').click();
  await page.locator('canvas').first().screenshot({ path: join(outDir, 'tunis-map.png') });
  await page.getByRole('button', { name: 'Gammarth' }).click();
  await page.waitForFunction(() => window.__girviniaAudio().bed);
  await page.keyboard.press('Escape');
  const paused = await page.evaluate(() => window.__girviniaAudio());
  record('tunis pause mutes without forgetting consent', paused.allowSound && paused.holdQuiet && paused.targets.ambience === 0 && paused.label === 'Sound: on', JSON.stringify({ hold: paused.holdQuiet, target: paused.targets }));
  await page.locator('#shell-pause button', { hasText: 'Play' }).click();
  await page.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.gains.ambience > 0.2;
  });
  const resumed = await page.evaluate(() => window.__girviniaAudio());
  record('tunis resume restores ambience', !resumed.holdQuiet && resumed.targets.ambience > 0.2 && resumed.bed, JSON.stringify({ hold: resumed.holdQuiet, bed: resumed.bed, targets: resumed.targets }));
  await page.locator('#world-map-button').click();
  await page.getByRole('button', { name: /Petite Sicile/ }).click();
  const street = page.locator('#scene canvas[data-x]');
  await street.click();
  async function walkTo(axis, target, key) {
    await page.keyboard.down(key);
    try {
      await page.waitForFunction(({ axis, target, key }) => {
        const position = Number(document.querySelector('#scene canvas[data-x]').dataset[axis]);
        return key === 'ArrowUp' ? position <= target : position >= target;
      }, { axis, target, key }, { timeout: 5000 });
    } finally {
      await page.keyboard.up(key);
    }
  }
  await walkTo('y', 106, 'ArrowUp');
  await walkTo('x', 136, 'ArrowRight');
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Next' }).click();
  await walkTo('x', 209, 'ArrowRight');
  await page.keyboard.press('Space');
  await page.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
  await page.getByRole('heading', { name: 'HARBOUR HOPPER' }).waitFor();
  const hopper = await page.evaluate(() => ({
    snap: window.__girviniaAudio(),
    contexts: window.__audioContexts.length
  }));
  record('tunis hopper shares one context', hopper.snap.platform && hopper.contexts === 1 && hopper.snap.targets.ambience > 0.2, JSON.stringify({ platform: hopper.snap.platform, contexts: hopper.contexts, targets: hopper.snap.targets }));
  await page.keyboard.press('Escape');
  const hopperPaused = await page.evaluate(() => window.__girviniaAudio());
  record('tunis hopper pause', hopperPaused.holdQuiet && hopperPaused.targets.ambience === 0, JSON.stringify(hopperPaused.targets));
  await page.locator('#shell-pause button', { hasText: 'Play' }).click();
  await page.locator('#sound-toggle').click();
  await page.locator('#sound-toggle').click();
  const hopperOn = await page.evaluate(() => ({
    snap: window.__girviniaAudio(),
    contexts: window.__audioContexts.length
  }));
  record('tunis hopper OFF then ON', hopperOn.snap.allowSound && hopperOn.snap.platform && hopperOn.contexts === 1 && hopperOn.snap.targets.ambience > 0.2, JSON.stringify({ label: hopperOn.snap.label, contexts: hopperOn.contexts }));
  await page.locator('canvas').first().screenshot({ path: join(outDir, 'tunis-harbour.png') });
  await page.close();

  const quiet = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const quietErrors = await enterTunis(quiet, 'SOUND OFF');
  const before = await quiet.evaluate(() => ({
    contexts: window.__audioContexts.length,
    snap: window.__girviniaAudio()
  }));
  record('tunis mobile no context before consent', before.contexts === 0 && before.snap.state === 'none' && before.snap.bed === false, JSON.stringify(before));
  await quiet.locator('#sound-toggle').click();
  await quiet.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.targets.ambience > 0.2 && snap.state === 'running';
  });
  await quiet.locator('#sound-toggle').click();
  const silenced = await quiet.evaluate(() => window.__girviniaAudio());
  record('tunis mobile OFF after ON', silenced.allowSound === false && silenced.targets.ambience === 0 && !silenced.bed, JSON.stringify({ bed: silenced.bed, targets: silenced.targets }));
  await quiet.locator('#sound-toggle').click();
  await quiet.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.gains.ambience > 0.2;
  });
  record('tunis mobile ON again', true, 'ambience is audible again');
  record('tunis mobile console', quietErrors.length === 0, quietErrors.join(' | '));
  await quiet.screenshot({ path: join(outDir, 'tunis-mobile.png') });
  await quiet.close();

  const belgrade = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const belgradeErrors = await enterBelgrade(belgrade, 'SOUND ON');
  await belgrade.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.bed && snap.url === 'street' && snap.musicTheme === 'street' && snap.targets.ambience > 0.2 && snap.state === 'running';
  });
  record('belgrade console', belgradeErrors.length === 0, belgradeErrors.join(' | '));
  record('belgrade one context', (await countContexts(belgrade)) === 1, String(await countContexts(belgrade)));
  for (let i = 0; i < 2; i += 1) {
    await belgrade.locator('#btn-sound').click();
    await belgrade.locator('#btn-sound').click();
  }
  const belgradeOn = await belgrade.evaluate(() => window.__girviniaAudio());
  record('belgrade repeated toggle', belgradeOn.allowSound && belgradeOn.bed && belgradeOn.url === 'street' && belgradeOn.targets.ambience > 0.2, belgradeOn.label);
  await belgrade.locator('#btn-sound').click();
  await belgrade.locator('#btn-map').click();
  await belgrade.getByRole('button', { name: 'DIMM' }).click();
  await belgrade.locator('#btn-sound').click();
  await belgrade.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.allowSound && snap.url === 'club' && snap.musicTheme === 'club' && snap.targets.ambience > 0.2;
  });
  record('belgrade scene change then ON', true, await belgrade.evaluate(() => window.__girviniaAudio().url));
  await belgrade.screenshot({ path: join(outDir, 'belgrade-dimm.png') });
  await belgrade.locator('#btn-map').click();
  await belgrade.locator('canvas').last().screenshot({ path: join(outDir, 'belgrade-map.png') });
  await belgrade.keyboard.press('Escape');
  const belgradePaused = await belgrade.evaluate(() => window.__girviniaAudio());
  record('belgrade pause mute', belgradePaused.holdQuiet && belgradePaused.targets.ambience === 0 && belgradePaused.allowSound, JSON.stringify({ hold: belgradePaused.holdQuiet, allow: belgradePaused.allowSound, targets: belgradePaused.targets }));
  await belgrade.locator('#shell-pause button', { hasText: 'Play' }).click();
  record('belgrade resume', (await belgrade.evaluate(() => window.__girviniaAudio().targets.ambience)) > 0.2, '');
  await belgrade.close();

  const belgradeOff = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  await enterBelgrade(belgradeOff, 'SOUND OFF');
  const offSnap = await belgradeOff.evaluate(() => ({
    contexts: window.__audioContexts.length,
    snap: window.__girviniaAudio()
  }));
  record('belgrade tablet no audio before consent', offSnap.contexts === 0 && offSnap.snap.bed === false, JSON.stringify(offSnap.snap.state));
  await belgradeOff.locator('#btn-sound').click();
  await belgradeOff.waitForFunction(() => window.__girviniaAudio().bed && window.__girviniaAudio().targets.ambience > 0.2);
  await belgradeOff.locator('#btn-sound').click();
  await belgradeOff.locator('#btn-sound').click();
  record('belgrade tablet toggle', (await belgradeOff.evaluate(() => window.__girviniaAudio().allowSound)) === true, '');
  await belgradeOff.screenshot({ path: join(outDir, 'belgrade-tablet.png') });
  await belgradeOff.close();
  for (const game of [
    { path: 'tunis', sound: '#sound-toggle', board: '#scene', menu: '#nav', patrol: 'Coastal Patrol' },
    { path: 'arcades', sound: '#btn-sound', board: '#panel', menu: '#menu-bar', patrol: 'Sava Patrol' }
  ]) {
    const mobile = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 740 } });
    let finishSignature;
    const slowSignature = new Promise((resolve) => { finishSignature = resolve; });
    await mobile.route('**/parallel-hearts-v04.wav', async (route) => {
      await slowSignature;
      await route.abort();
    });
    try {
      await mobile.goto(base + '/' + game.path + '/index.html');
      const welcome = mobile.locator('.gsb-boot');
      const title = welcome.getByRole('heading', { name: game.path === 'tunis' ? 'LOVE TUNIS' : 'LOVE BELGRADE' });
      await title.waitFor();
      await mobile.getByRole('button', { name: 'SOUND ON', exact: true }).tap();
      const play = welcome.getByRole('button', { name: 'Play', exact: true });
      await play.waitFor({ timeout: 6500 });
      const readable = await title.evaluate((heading) => {
        const card = heading.closest('.gsb-card');
        const titleBounds = heading.getBoundingClientRect();
        const wordmark = card.querySelector('.gsb-wordmark');
        const playBounds = card.querySelector('.gsb-play').getBoundingClientRect();
        return getComputedStyle(wordmark).backgroundColor === 'rgb(8, 19, 12)'
          && wordmark.scrollWidth <= wordmark.clientWidth
          && parseFloat(getComputedStyle(heading).fontSize) >= 30
          && titleBounds.left >= 0 && titleBounds.right <= innerWidth
          && playBounds.bottom <= innerHeight && playBounds.height >= 48
          && card.scrollWidth <= card.clientWidth
          && card.querySelector('.gsb-skip').hidden;
      });
      record(game.path + ' welcome title and Play fit the phone with no redundant Skip', readable, '');
      await play.tap();
      await mobile.locator('.gsb-choice').waitFor({ state: 'hidden' });
      await mobile.locator('.cast-card').first().tap();
      await mobile.locator('#cast-start').tap();
      await dismissStory(mobile);
      const sound = mobile.locator(game.sound);
      await sound.waitFor();
      const order = await mobile.evaluate(({ board, menu }) => {
        const stage = document.querySelector(board).getBoundingClientRect();
        const tools = document.querySelector(menu).getBoundingClientRect();
        return stage.height > 0 && stage.bottom <= tools.top;
      }, game);
      record(game.path + ' sound-on mobile boot never waits for the startup recording and keeps the menu below the game', order, '');
      await mobile.getByRole('button', { name: game.patrol, exact: true }).tap();
      await mobile.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
      const dialogSound = mobile.locator('dialog .game-sound-modal');
      const musicTheme = game.path === 'tunis' ? 'CHASE' : 'escape';
      await mobile.waitForFunction((theme) => window.__girviniaAudio().musicTheme === theme, musicTheme);
      await dialogSound.tap();
      await mobile.waitForFunction(() => !window.__girviniaAudio().allowSound);
      await dialogSound.tap();
      await mobile.waitForFunction((theme) => window.__girviniaAudio().allowSound && window.__girviniaAudio().musicTheme === theme, musicTheme);
      record(game.path + ' can switch sound off and on inside a live challenge', true, '');
    } finally {
      finishSignature();
      await mobile.unrouteAll({ behavior: 'wait' });
      await mobile.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ passed: results.filter((item) => item.ok).length, failed: failed.length, results }, null, 2));
if (failed.length) process.exit(1);
