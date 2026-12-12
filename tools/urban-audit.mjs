import { chaseRoute } from '../tunis/core/chase-routes.js';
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
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  const soundChoice = soundLabel;
  await page.getByRole('button', { name: soundChoice, exact: true }).click();
  await page.locator('button.gsb-play').click();
  return errors;
}

async function chooseCharacter(page, index, name, method = 'keyboard') {
  const cards = page.locator('.cast-card');
  if (method === 'mouse') {
    await cards.nth(index).click();
  } else {
    await cards.nth(0).focus();
    for (let i = 0; i < index; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
  }
  await page.locator('#cast-display-name').waitFor({ state: 'visible' });
  if (await cards.nth(index).getAttribute('aria-pressed') !== 'true') {
    throw new Error('Character was not selected before name entry.');
  }
  await page.locator('#cast-display-name').fill(name);
  if (method === 'mouse') await page.locator('#cast-start').click();
  else await page.keyboard.press('Enter');
  await page.locator('.cast-select-overlay').waitFor({ state: 'detached' });
  await dismissStory(page);
}

async function walkToward(page, read) {
  for (let i = 0; i < 50; i += 1) {
    const gap = await page.evaluate(read);
    if (gap.dist < 20) return gap;
    const key = Math.abs(gap.dx) > Math.abs(gap.dy)
      ? (gap.dx > 0 ? 'ArrowRight' : 'ArrowLeft')
      : (gap.dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await page.keyboard.down(key);
    await page.waitForTimeout(120);
    await page.keyboard.up(key);
  }
  return page.evaluate(read);
}

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(ok ? 'PASS' : 'FAIL', name, detail || '');
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });

try {
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = await boot(desktop, base + '/tunis/index.html', 'SOUND ON');
  await chooseCharacter(desktop, 0, 'Zoufri');
  await desktop.locator('#world-map-button').click();
  await desktop.screenshot({ path: join(outDir, 'tunis-hamma-map.png') });
  await desktop.getByRole('button', { name: 'La Marsa' }).click();
  await desktop.locator('#scene canvas').waitFor();
  await desktop.waitForFunction(() => window.__girviniaStreet && window.__girviniaStreet().hamma);
  const street = await desktop.evaluate(() => window.__girviniaStreet());
  record('tunis hamma present', !!street.hamma && street.crowd >= 4, JSON.stringify(street.hamma));
  record('tunis console', errors.length === 0, errors.join(' | '));
  await desktop.locator('#scene canvas').click();
  const reached = await walkToward(desktop, () => {
    const snap = window.__girviniaStreet();
    const canvas = document.querySelector('#scene canvas');
    const px = Number(canvas.dataset.x);
    const py = Number(canvas.dataset.y);
    return { dx: snap.hamma.x - px, dy: snap.hamma.y - py, dist: Math.hypot(snap.hamma.x - px, snap.hamma.y - py) };
  });
  record('tunis reached hamma', reached.dist < 36, JSON.stringify(reached));
  await desktop.keyboard.press('Space');
  const dialogue = desktop.locator('#scene .lcd-dialogue');
  await dialogue.waitFor({ state: 'visible' });
  const streetCanvas = desktop.locator('#scene canvas[data-x]');
  await streetCanvas.evaluate((canvas) => {
    canvas.addEventListener('pointerdown', () => {
      canvas.dataset.auditOutsidePointer = 'received';
    }, { once: true });
  });
  await streetCanvas.click({ position: { x: 12, y: 12 } });
  record('Tunis click outside Hamma dialogue is blocked',
    await dialogue.isVisible() && await streetCanvas.getAttribute('data-audit-outside-pointer') === null,
    'dialogue stays open and the street receives no pointerdown');
  await desktop.getByRole('button', { name: 'Ask what happened' }).click();
  const asked = await desktop.locator('#scene [aria-live="polite"]').last().textContent();
  record('tunis ask dialogue', /cafe card/i.test(asked), asked);
  const saved = await desktop.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).urban);
  record('tunis save remembers the ask', saved.asked >= 1 && saved.quests.id === 'open', JSON.stringify(saved.quests));
  await desktop.locator('#leave-your-trace').focus();
  await desktop.keyboard.press('Enter');
  await desktop.locator('dialog[open]').waitFor();
  record('Tunis opens Leave your trace by keyboard without pausing', await desktop.locator('#shell-pause').isHidden());
  await desktop.getByRole('button', { name: 'Export proposal' }).click();
  await desktop.locator('dialog [role="status"]').filter({ hasText: /name/i }).waitFor();
  const formStatus = await desktop.locator('dialog [role="status"]').textContent();
  record('trace rejects an empty proposal', /name/i.test(formStatus), formStatus);
  await desktop.locator('dialog input[name="name"]').fill('Cafe violin');
  await desktop.locator('dialog textarea[name="description"]').fill('A street player between two cafes.');
  await desktop.locator('dialog input[name="consent"]').check();
  await desktop.getByRole('button', { name: 'Export proposal' }).click();
  const exported = await desktop.locator('dialog [role="status"]').textContent();
  record('trace exports locally and does not claim publication', /not configured/i.test(exported) && !/published successfully/i.test(exported), exported);
  await desktop.locator('dialog button', { hasText: 'Back' }).click();
  await desktop.keyboard.press('Escape');
  const paused = await desktop.locator('#shell-pause').isVisible();
  await desktop.locator('#shell-pause button', { hasText: 'Play' }).click();
  record('pause closed', await desktop.locator('#shell-pause').isHidden(), String(paused));
  await desktop.locator('#sound-toggle').click();
  await desktop.locator('#sound-toggle').click();
  const sound = await desktop.locator('#sound-toggle').textContent();
  record('sound off then on', sound === 'Sound: on', sound);
  await desktop.screenshot({ path: join(outDir, 'tunis-hamma.png') });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const mobileErrors = await boot(mobile, base + '/tunis/index.html', 'SOUND OFF');
  await chooseCharacter(mobile, 0, 'Zoufri', 'mouse');
  await mobile.getByRole('button', { name: 'Gammarth' }).click();
  await mobile.waitForFunction(() => window.__girviniaStreet && window.__girviniaStreet().crowd >= 4);
  record('tunis mobile crowd', true, '');
  record('tunis mobile console', mobileErrors.length === 0, mobileErrors.join(' | '));
  await mobile.screenshot({ path: join(outDir, 'tunis-hamma-mobile.png') });

  const tablet = await browser.newPage({ hasTouch: true, viewport: { width: 768, height: 1024 } });
  const tabletErrors = await boot(tablet, base + '/arcades/index.html', 'SOUND ON');
  await chooseCharacter(tablet, 0, 'Nika');
  await tablet.keyboard.press('Enter');
  await tablet.locator('#screen').waitFor();
  await tablet.waitForFunction(() => window.__girviniaStreet && window.__girviniaStreet().miki);
  record('belgrade miki provisional', true, await tablet.evaluate(() => window.__girviniaStreet().staff));
  record('belgrade tablet console', tabletErrors.length === 0, tabletErrors.join(' | '));
  await tablet.locator('#leave-your-trace').tap();
  await tablet.locator('dialog[open]').waitFor();
  record('Belgrade opens Leave your trace by touch without pausing', await tablet.locator('#shell-pause').isHidden());
  await tablet.locator('dialog').getByRole('button', { name: 'Back' }).tap();
  await tablet.locator('#screen').click();
  const miki = await walkToward(tablet, () => {
    const snap = window.__girviniaStreet();
    const canvas = document.querySelector('#screen');
    const px = Number(canvas.dataset.x);
    const py = Number(canvas.dataset.y);
    return { dx: snap.miki.x - px, dy: snap.miki.y - py, dist: Math.hypot(snap.miki.x - px, snap.miki.y - py) };
  });
  record('belgrade reached miki', miki.dist < 40, JSON.stringify(miki));
  await tablet.keyboard.press('Space');
  await tablet.locator('#talk').getByText(/not yet approved/i).waitFor({ timeout: 5000 }).catch(async (error) => {
    console.error(await tablet.locator('#status').textContent(), await tablet.locator('#talk').textContent());
    throw error;
  });
  const provisional = await tablet.locator('#talk').textContent();
  record('miki dialogue is provisional', /not yet approved/i.test(provisional), provisional.slice(0, 180));
  await tablet.getByRole('button', { name: 'Keep walking' }).click();
  const memory = await tablet.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).urban);
  record('belgrade save remembers the decline', memory.declined >= 1, JSON.stringify(memory));
  await tablet.screenshot({ path: join(outDir, 'belgrade-miki.png') });

  // Re-enter the encounter after the decline and unlock the delivery through Miki.
  const approachMiki = () => walkToward(tablet, () => {
    const { miki } = window.__girviniaStreet();
    const { x, y } = document.querySelector('#screen').dataset;
    const dx = miki.x - Number(x);
    const dy = miki.y - Number(y);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  });
  await approachMiki();
  await tablet.keyboard.press('Space');
  await tablet.getByRole('button', { name: 'Ask what happened' }).click();
  await approachMiki();
  await tablet.keyboard.press('Space');
  await tablet.getByRole('button', { name: 'Find the lost record' }).click();
  const delivery = tablet.getByRole('dialog', { name: 'The Lost Record' });
  await tablet.clock.install();
  await delivery.getByRole('button', { name: 'Start delivery' }).click();
  await tablet.clock.fastForward(31000);
  await delivery.getByRole('status').filter({ hasText: 'before the record arrived' }).waitFor();
  const recordState = () => tablet.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).urban.quests.record);
  record('belgrade timeout leaves the record quest open', await recordState() === 'open');
  await delivery.getByRole('button', { name: 'Try again' }).click();
  for (const key of ['Down', 'Down', 'Down', 'Up', 'Right', 'Right', 'Right', 'Right', 'Up', 'Up']) {
    await tablet.keyboard.press('Arrow' + key);
  }
  await delivery.getByRole('status').filter({ hasText: 'Record delivered' }).waitFor();
  record('belgrade retry delivers the record and saves it', await recordState() === 'done');
  await delivery.getByRole('button', { name: 'Back to the street' }).click();
  await tablet.locator('#screen').waitFor({ state: 'visible' });

  // Hamma's chase unlocks the bicycle in the existing save.
  await desktop.locator('#scene canvas[data-x]').click();
  const approachHamma = () => walkToward(desktop, () => {
    const { hamma } = window.__girviniaStreet();
    const { x, y } = document.querySelector('#scene canvas[data-x]').dataset;
    const dx = hamma.x - Number(x);
    const dy = hamma.y - Number(y);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  });
  await approachHamma();
  await desktop.keyboard.press('Space');
  await desktop.getByRole('button', { name: 'Help Hamma' }).click();
  await desktop.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
  const hammaChase = desktop.getByRole('dialog', { name: 'Run, Hamma, Run' });
  const centered = await hammaChase.evaluate(dialog => {
    const bounds = dialog.getBoundingClientRect();
    return dialog.matches(':modal') && bounds.width > 640 &&
      Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2) < 12 &&
      Math.abs(bounds.top + bounds.height / 2 - innerHeight / 2) < 12;
  });
  record('Hamma opens an expanded centered scene', centered);
  await hammaChase.getByRole('button', { name: 'Start chase' }).click();
  await desktop.keyboard.down('ArrowLeft');
  try {
    await hammaChase.getByRole('status').filter({ hasText: 'caught up' }).waitFor();
  } finally {
    await desktop.keyboard.up('ArrowLeft');
  }
  record('Hamma failure offers a retry in the same expanded scene', await hammaChase.isVisible());
  await hammaChase.getByRole('button', { name: 'Try again' }).click();
  await desktop.keyboard.down('ArrowRight');
  try {
    for (const obstacle of chaseRoute('LMS', 'hamma').obstacles) {
      await desktop.waitForFunction(x => Number(document.querySelector('dialog canvas').dataset.x) >= x - 43, obstacle.x);
      await desktop.keyboard.press('Space');
    }
    await hammaChase.getByRole('status').filter({ hasText: 'Safe at the café kiosk' }).waitFor();
  } finally {
    await desktop.keyboard.up('ArrowRight');
  }
  const bikeUnlocked = await desktop.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).urban.quests.bike);
  record('Hamma wins by jumping through the longer route and unlocks his bicycle', bikeUnlocked === 'open');
  await hammaChase.getByRole('button', { name: 'Back to the street' }).click();
  await walkToward(desktop, () => {
    const { x, y } = document.querySelector('#scene canvas[data-x]').dataset;
    const dx = 146 - Number(x);
    const dy = 158 - Number(y);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  });
  await desktop.keyboard.press('Space');
  const bicycle = desktop.getByRole('dialog', { name: "Hamma's Bicycle" });
  await bicycle.getByRole('button', { name: 'Pedal' }).click();
  await bicycle.getByRole('status').filter({ hasText: 'Stretch 2 of 9' }).waitFor();
  await bicycle.getByRole('button', { name: 'Left' }).click();
  await bicycle.getByRole('button', { name: 'Pedal' }).click();
  await bicycle.getByRole('status').filter({ hasText: 'ride is over' }).waitFor();
  const bikeState = () => desktop.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).urban.quests.bike);
  record('tunis collisions leave the bicycle quest open', await bikeState() === 'open');
  await bicycle.getByRole('button', { name: 'Try again' }).click();
  let lane = 1;
  for (const [index, nextLane] of [0, 1, 2, 1, 2, 1, 0, 1, 1].entries()) {
    if (nextLane !== lane) await desktop.keyboard.press(nextLane < lane ? 'ArrowLeft' : 'ArrowRight');
    lane = nextLane;
    await desktop.keyboard.press('Space');
    if (index < 8) await bicycle.getByRole('status').filter({ hasText: 'Stretch ' + (index + 2) + ' of 9' }).waitFor();
  }
  await bicycle.getByRole('status').filter({ hasText: 'Bicycle returned' }).waitFor();
  record('tunis retry returns the bicycle and saves it', await bikeState() === 'done');

  const bikePhone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await bikePhone.addInitScript(() => {
    localStorage.setItem('girvinia.tunis.v1', JSON.stringify({
      character: 'Zoufri', focus: 'LMS', urban: { quests: { run: 'done', bike: 'open' } }
    }));
  });
  await boot(bikePhone, base + '/tunis/index.html', 'SOUND ON');
  await bikePhone.getByRole('button', { name: /Continue as/ }).tap();
  await dismissStory(bikePhone);
  await bikePhone.getByRole('button', { name: /La Marsa/ }).tap();
  await walkToward(bikePhone, () => {
    const { x, y } = document.querySelector('#scene canvas[data-x]').dataset;
    const dx = 146 - Number(x);
    const dy = 158 - Number(y);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  });
  await bikePhone.getByRole('button', { name: 'Interact', exact: true }).tap();
  const phoneRide = bikePhone.getByRole('dialog', { name: "Hamma's Bicycle" });
  await bikePhone.waitForFunction(() => window.__girviniaAudio().musicTheme === 'BIKE');
  const phonePedal = phoneRide.getByRole('button', { name: 'Pedal', exact: true });
  record('bicycle exposes a Space keycap on a phone', await phonePedal.getAttribute('data-keycap') === 'SPACE');
  lane = 1;
  for (const [index, nextLane] of [0, 1, 2, 2, 2, 1, 0, 1, 1].entries()) {
    if (nextLane !== lane) await phoneRide.getByRole('button', { name: nextLane < lane ? 'Left' : 'Right', exact: true }).tap();
    lane = nextLane;
    if (index < 3) {
      await phonePedal.scrollIntoViewIfNeeded();
      await bikePhone.waitForFunction(() => {
        const beat = document.querySelector('dialog progress');
        return beat && beat.value >= 12 && beat.value < 78;
      });
    }
    if (index === 3) await phoneRide.getByText('Spare heart ready.', { exact: true }).waitFor();
    await phonePedal.tap();
    if (index < 8) await phoneRide.getByRole('status').filter({ hasText: 'Stretch ' + (index + 2) + ' of 9' }).waitFor();
    if (index === 3) {
      await phoneRide.getByRole('status').filter({ hasText: 'Spare heart absorbed the bump' }).waitFor();
      record('three rhythmic pedals earn a spare heart that absorbs a bump', true);
    }
  }
  await phoneRide.getByRole('status').filter({ hasText: 'Bicycle returned' }).waitFor();
  await phoneRide.getByRole('button', { name: 'Back to the street' }).tap();
  await bikePhone.waitForFunction(() => window.__girviniaAudio().musicTheme === 'LMS');
  record('bicycle finishes with touch and restores the street theme', await bikePhone.evaluate(() =>
    JSON.parse(localStorage.getItem('girvinia.tunis.v1')).urban.quests.bike === 'done'));
  await bikePhone.close();

  const coast = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const coastErrors = await boot(coast, base + '/tunis/index.html', 'SOUND OFF');
  await chooseCharacter(coast, 0, 'Zoufri', 'mouse');
  await coast.getByRole('button', { name: /Petite Sicile/ }).tap();
  const coastStreet = coast.locator('#scene canvas[data-x]');
  await coastStreet.tap();
  const approachDuo = () => walkToward(coast, () => {
    const [ramboX, ramboY] = window.__girviniaStreet().duo.rambo;
    const { x, y } = document.querySelector('#scene canvas[data-x]').dataset;
    const dx = ramboX - Number(x);
    const dy = ramboY - Number(y);
    return { dx, dy, dist: Math.hypot(dx, dy) };
  });
  await approachDuo();
  await coast.getByRole('button', { name: 'Interact', exact: true }).tap();
  await coast.getByRole('button', { name: 'Ask them to play first' }).tap();
  const performance = coast.getByRole('dialog', { name: /RAMBO & BORHEN — Petite Sicile/ });
  await performance.getByRole('button', { name: 'Enable sound and replay' }).tap();
  await coast.waitForFunction(() => {
    const snap = window.__girviniaAudio();
    return snap.state === 'running' && snap.allowSound && snap.gains.sfx > 0;
  });
  const performanceStart = Date.now();
  await performance.getByRole('status').filter({ hasText: 'The square applauds' }).waitFor();
  record('Petite Sicile duo plays its complete ten-second performance',
    Date.now() - performanceStart >= 9000 && coastErrors.length === 0, coastErrors.join(' | '));
  await performance.getByRole('button', { name: 'Back to the street' }).tap();
  await coast.getByRole('button', { name: 'Interact', exact: true }).tap();
  await coast.getByRole('button', { name: 'Help them escape with the drums' }).tap();
  await coast.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
  const escort = coast.getByRole('dialog', { name: 'Save the Drums' });
  await escort.getByRole('button', { name: 'Start chase' }).tap();
  for (const obstacle of chaseRoute('GLT', 'duo').obstacles) {
    await coast.waitForFunction(x => Number(document.querySelector('dialog canvas').dataset.x) >= x - 46, obstacle.x);
    await escort.getByRole('button', { name: 'Jump', exact: true }).tap();
  }
  await escort.getByRole('status').filter({ hasText: 'Safe at the courtyard' }).waitFor();
  const drumsSaved = await coast.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).urban.quests['duo-run']);
  record('Petite Sicile escort wins with touch jumps and saves the result', drumsSaved === 'done' && coastErrors.length === 0, coastErrors.join(' | '));
  await escort.getByRole('button', { name: 'Back to the street' }).tap();
  await coastStreet.waitFor();
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
if (failed.length) process.exit(1);
