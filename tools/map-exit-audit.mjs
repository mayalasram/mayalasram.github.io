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

async function acknowledge(page) {
  await page.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
}

async function boot(page, path) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  const soundChoice = 'SOUND OFF';
  await page.getByRole('button', { name: soundChoice, exact: true }).click();
  await page.locator('button.gsb-play').click();
  return errors;
}

async function confirmMap(page, key = 'Enter') {
  // Chrome can leave focus on the travel bar after the character dialog closes.
  // Enter then activates that button and the street never opens.
  await page.locator('#panel canvas[data-map-view], #scene canvas[data-map-view]').last().focus();
  await page.keyboard.press(key);
}

async function waitForStreet(page) {
  const screen = page.locator('#screen');
  try {
    await screen.waitFor();
  } catch (error) {
    const state = await page.evaluate(() => ({
      active: (document.activeElement?.tagName || '') + ' ' + (document.activeElement?.textContent || '').trim().slice(0, 48),
      view: document.body.dataset.view || '',
      paused: document.body.dataset.paused || '',
      status: document.querySelector('#status')?.textContent || '',
      dialogs: [...document.querySelectorAll('dialog[open]')].map((node) => node.className),
      stageHidden: Boolean(document.querySelector('.stage')?.hidden)
    }));
    throw new Error('The street canvas stayed hidden. ' + JSON.stringify(state), { cause: error });
  }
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
  await page.locator('#cast-display-name').focus();
  if (method === 'mouse') await page.locator('#cast-start').click();
  else await page.keyboard.press('Enter');
  await page.locator('.cast-select-overlay').waitFor({ state: 'detached' });
  await dismissStory(page);
}

async function walkToward(page, read) {
  for (let i = 0; i < 60; i += 1) {
    const gap = await page.evaluate(read);
    if (gap.dist < 28) return gap;
    const key = Math.abs(gap.dx) > Math.abs(gap.dy)
      ? (gap.dx > 0 ? 'ArrowRight' : 'ArrowLeft')
      : (gap.dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await page.keyboard.down(key);
    await page.waitForTimeout(160);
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = await boot(page, base + '/arcades/index.html');
  await chooseCharacter(page, 0, 'Nika');
  await page.locator('[data-map-view="overview"]').waitFor();
  await confirmMap(page);
  await waitForStreet(page);
  await page.locator('#screen').click();
  const door = await walkToward(page, () => {
    const canvas = document.querySelector('#screen');
    const px = Number(canvas.dataset.x);
    const py = Number(canvas.dataset.y);
    const x = 26;
    const y = 104;
    return { dx: x - px, dy: y - py, dist: Math.hypot(x - px, y - py), px, py };
  });
  record('reached city map door', door.dist < 36, JSON.stringify(door));
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.body.dataset.view === 'map');
  const mapView = await page.evaluate(() => ({
    view: document.body.dataset.view,
    stageHidden: document.querySelector('.stage').hidden,
    map: document.querySelector('#panel canvas')?.getAttribute('aria-label') || '',
    status: document.querySelector('#status').textContent
  }));
  record('exit shows the map instead of the street', mapView.stageHidden && /city map/i.test(mapView.status) && /map/i.test(mapView.map), JSON.stringify(mapView));
  await page.screenshot({ path: join(outDir, 'belgrade-map-exit.png') });
  await confirmMap(page);
  await page.waitForFunction(() => document.body.dataset.view === 'world' && /Arrived/i.test(document.querySelector('#status').textContent));
  const back = await page.evaluate(() => ({
    view: document.body.dataset.view,
    stageHidden: document.querySelector('.stage').hidden,
    status: document.querySelector('#status').textContent
  }));
  record('enter from the map returns to the street', back.view === 'world' && back.stageHidden === false && /Arrived/.test(back.status), JSON.stringify(back));
  await page.locator('#screen').click();
  const person = await walkToward(page, () => {
    const canvas = document.querySelector('#screen');
    const px = Number(canvas.dataset.x);
    const py = Number(canvas.dataset.y);
    return { dx: 120 - px, dy: 150 - py, dist: Math.hypot(120 - px, 150 - py) };
  });
  record('reached Ana', person.dist < 36, JSON.stringify(person));
  await page.keyboard.press('Enter');
  await page.locator('#talk').waitFor({ state: 'visible' });
  const screen = page.locator('#screen');
  await screen.evaluate((canvas) => {
    canvas.addEventListener('pointerdown', () => {
      canvas.dataset.auditOutsidePointer = 'received';
    }, { once: true });
  });
  await screen.click({ position: { x: 20, y: 20 } });
  record('click outside dialogue cannot control the street',
    await page.locator('#talk').isVisible() && await screen.getAttribute('data-audit-outside-pointer') === null,
    'dialogue stays open and the street receives no pointerdown');
  await page.waitForFunction(() => /Hi!/.test(document.querySelector('#talk p:not(.lcd-name)')?.textContent || ''));
  const talk = await page.locator('#talk').textContent();
  record('enter talks to Ana', /Ana/i.test(talk) && /Hi!/.test(talk), talk.slice(0, 160));
  await page.screenshot({ path: join(outDir, 'belgrade-talk-enter.png') });
  const before = await page.locator('#talk p:not(.lcd-name)').textContent();
  await page.keyboard.press('Space');
  await page.waitForFunction((previous) => {
    const box = document.querySelector('#talk');
    if (!box || box.hidden) return true;
    return (box.querySelector('p:not(.lcd-name)')?.textContent || '') !== previous;
  }, before);
  const afterTalk = await page.evaluate(() => {
    const box = document.querySelector('#talk');
    return { open: Boolean(box && !box.hidden), text: box ? box.textContent : '' };
  });
  record('space continues the conversation', afterTalk.open ? afterTalk.text !== before : true, afterTalk.text.slice(0, 140));
  record('belgrade console', errors.length === 0, errors.join(' | '));

  const tunis = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const tunisErrors = await boot(tunis, base + '/tunis/index.html');
  await chooseCharacter(tunis, 0, 'Zoufri', 'mouse');
  await tunis.getByRole('heading', { name: 'WORLD MAP' }).waitFor();
  await confirmMap(tunis, 'Space');
  await tunis.getByRole('heading', { name: 'Gammarth' }).waitFor();
  const district = await tunis.evaluate(() => ({
    heading: document.querySelector('#scene h2')?.textContent || '',
    canvases: document.querySelectorAll('#scene canvas').length
  }));
  record('tunis space enters the district', district.heading === 'Gammarth' && district.canvases === 1, JSON.stringify(district));
  await tunis.locator('#scene canvas').click();
  const emine = await walkToward(tunis, () => {
    const canvas = document.querySelector('#scene canvas');
    const px = Number(canvas.dataset.x);
    const py = Number(canvas.dataset.y);
    return { dx: 132 - px, dy: 124 - py, dist: Math.hypot(132 - px, 124 - py) };
  });
  record('reached Emine', emine.dist < 40, JSON.stringify(emine));
  await tunis.keyboard.press('Space');
  await tunis.locator('#scene .lcd-dialogue').waitFor({ state: 'visible' });
  const line = await tunis.locator('#scene .lcd-dialogue').textContent();
  await tunis.locator('#scene canvas').first().click({ position: { x: 18, y: 18 } });
  record('Tunis click outside dialogue cannot control the street', await tunis.locator('#scene .lcd-dialogue').isVisible(), 'dialogue remains modal');
  record('space talks in Tunis', line.length > 8, line.slice(0, 140));
  for (let i = 0; i < 4; i += 1) {
    if ((await tunis.locator('#scene .lcd-dialogue').count()) === 0) break;
    await tunis.keyboard.press('Enter');
    await tunis.waitForTimeout(40);
  }
  await tunis.keyboard.press('KeyM');
  await tunis.getByRole('heading', { name: 'WORLD MAP' }).waitFor();
  const backOnMap = await tunis.evaluate(() => ({
    heading: document.querySelector('#scene h2')?.textContent || '',
    canvases: document.querySelectorAll('#scene canvas').length
  }));
  record('tunis exit returns to the map alone', backOnMap.heading === 'WORLD MAP' && backOnMap.canvases === 1, JSON.stringify(backOnMap));
  await tunis.screenshot({ path: join(outDir, 'tunis-map-exit.png') });
  record('tunis console', tunisErrors.length === 0, tunisErrors.join(' | '));

  await tunis.getByRole('button', { name: 'Side view', exact: true }).click();
  const tunisMap = tunis.locator('#scene canvas');
  await tunisMap.focus();
  await tunis.keyboard.down('ArrowLeft');
  try {
    await tunis.waitForFunction(() => Number(document.querySelector('#scene canvas').dataset.x) < 2050);
    record('Tunis cannot enter a district between entrances', await tunis.getByRole('button', { name: 'Enter nearby place' }).isDisabled());
    await tunis.waitForFunction(() => Number(document.querySelector('#scene canvas').dataset.x) < 1840);
  } finally {
    await tunis.keyboard.up('ArrowLeft');
  }
  await tunis.keyboard.press('Enter');
  await tunis.getByRole('heading', { name: 'La Marsa' }).waitFor();
  record('Tunis walks south from Gammarth and enters La Marsa by keyboard', true);

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const phoneErrors = await boot(phone, base + '/arcades/index.html');
  await chooseCharacter(phone, 0, 'Nika');
  await phone.locator('[data-map-view="overview"]').waitFor();
  await confirmMap(phone);
  await waitForStreet(phone);
  await phone.keyboard.press('KeyM');
  await phone.waitForFunction(() => document.body.dataset.view === 'map');
  const phoneMap = await phone.evaluate(() => ({
    stageHidden: document.querySelector('.stage').hidden,
    mapTop: document.querySelector('#panel canvas')?.getBoundingClientRect().top ?? -1,
    stageBox: document.querySelector('.stage').getBoundingClientRect().height
  }));
  record('phone map replaces the street', phoneMap.stageHidden && phoneMap.stageBox === 0 && phoneMap.mapTop >= 0, JSON.stringify(phoneMap));
  await confirmMap(phone, 'Space');
  await phone.waitForFunction(() => document.body.dataset.view === 'world');
  record('phone space enters the place', (await phone.locator('#screen').isVisible()), '');
  record('phone console', phoneErrors.length === 0, phoneErrors.join(' | '));

  for (const game of [
    { path: 'tunis', destination: '[data-map-view="overview"]' },
    { path: 'arcades', destination: '[data-map-view="overview"]' }
  ]) {
    const keys = await browser.newPage();
    await keys.goto(base + '/' + game.path + '/index.html');
    await keys.locator('.gsb-boot button').filter({ hasText: /^SOUND ON$/ }).waitFor();
    await keys.waitForFunction(() => document.activeElement?.textContent === 'SOUND ON');
    await keys.keyboard.press('ArrowRight');
    await keys.keyboard.press('Enter');
    await keys.waitForFunction(() => document.activeElement?.classList.contains('gsb-play'));
    await keys.keyboard.press('Enter');
    await keys.locator('.cast-card').first().waitFor();
    await keys.keyboard.press('ArrowRight');
    await keys.keyboard.press('Space');
    await keys.locator('#cast-display-name').waitFor({ state: 'visible' });
    await keys.locator('#cast-display-name').focus();
    await keys.keyboard.press('Enter');
    await keys.locator('.cast-select-overlay').waitFor({ state: 'detached' });
    await dismissStory(keys);
    await keys.locator(game.destination).waitFor();
    const desktopWidth = (await keys.locator(game.destination).boundingBox()).width;
    record(game.path + ' uses a wide play surface on desktop', desktopWidth >= 1100, String(desktopWidth));
    // One tap no longer crosses to the next stop. La Marsa sits east of Gammarth on the schematic.
    const toward = 'ArrowRight';
    const prompt = game.path === 'tunis' ? '🔓 La Marsa · Enter game' : '🔓 DIMM · Enter game';
    await keys.locator('#panel canvas[data-map-view], #scene canvas[data-map-view]').last().focus();
    await keys.keyboard.down(toward);
    try {
      await keys.waitForFunction((wanted) => [...document.querySelectorAll('[aria-live="polite"], [role="status"]')].some((node) => node.textContent === wanted), prompt);
    } finally {
      await keys.keyboard.up(toward);
    }
    await keys.keyboard.press('ArrowLeft');
    const side = keys.getByRole('button', { name: 'Side view', exact: true });
    await side.focus();
    await keys.keyboard.press('Enter');
    await keys.locator('[data-map-view="side"]').waitFor();
    const overview = keys.getByRole('button', { name: 'Top-down map', exact: true });
    await overview.focus();
    await keys.keyboard.press('Space');
    await keys.locator(game.destination).waitFor();
    record(game.path + ' starts on the overview and switches maps by keyboard', true);
    await keys.getByRole('button', { name: game.path === 'tunis' ? 'Coastal Patrol' : 'Sava Patrol', exact: true }).click();
    await keys.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
    const patrol = keys.getByRole('dialog');
    const patrolMeter = patrol.getByText(/3 hearts · 2 decoys/);
    await patrolMeter.waitFor();
    await keys.keyboard.press('Space');
    await patrol.getByText(/3 hearts · 1 decoys/).waitFor();
    await keys.keyboard.press(game.path === 'tunis' ? 'ArrowUp' : 'ArrowLeft');
    await patrol.locator(game.path === 'tunis' ? 'canvas[data-y="7"]' : 'canvas[data-x="12"]').waitFor();
    await keys.keyboard.press('Escape');
    await patrol.waitFor({ state: 'detached' });
    await keys.locator(game.destination).waitFor();
    record(game.path + ' patrol opens from the map, accepts a decoy and movement, and closes by keyboard', true);
    await keys.getByRole('button', { name: game.path === 'tunis' ? 'Coastal Patrol' : 'Sava Patrol', exact: true }).click();
    await keys.locator('dialog.gf-brief').getByRole('button', { name: 'OK', exact: true }).click();
    await patrol.getByRole('button', { name: 'Sweep now [F]', exact: true }).waitFor();
    await keys.keyboard.press('f');
    await patrol.getByText('Patrol down. Keep running!', { exact: true }).waitFor();
    await patrol.getByRole('button', { name: 'Sweep [F]', exact: true }).waitFor();
    await keys.keyboard.press('Escape');
    await patrol.waitFor({ state: 'detached' });
    record(game.path + ' sweep knocks down a nearby patrol and enters cooldown', true);
    await keys.close();

    const touch = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
    if (game.path === 'tunis') {
      await touch.addInitScript(() => {
        if (!localStorage.getItem('girvinia.tunis.v1')) {
          localStorage.setItem('girvinia.tunis.v1', JSON.stringify({ worldPosition: { x: 82, y: 207 } }));
        }
      });
    }
    await touch.goto(base + '/' + game.path + '/index.html');
    await touch.getByRole('button', { name: 'SOUND OFF', exact: true }).tap();
    await touch.locator('.gsb-play').tap();
    const card = touch.locator('.cast-card').nth(1);
    await card.tap();
    const field = touch.locator('#cast-display-name');
    await field.waitFor({ state: 'visible' });
    record(game.path + ' touch selection leaves the name keyboard closed',
      await card.getAttribute('aria-pressed') === 'true' && !(await field.evaluate(node => node === document.activeElement)));
    await field.tap();
    await field.fill('Tap test');
    await touch.locator('#cast-start').tap();
    await touch.locator('.cast-select-overlay').waitFor({ state: 'detached' });
    await dismissStory(touch);
    await touch.locator(game.destination).waitFor();
    record(game.path + ' can start with taps on a mobile viewport', true);
    const mobileWidth = (await touch.locator(game.destination).boundingBox()).width;
    record(game.path + ' play surface fills the phone width', mobileWidth >= 350 && mobileWidth <= 390, String(mobileWidth));
    const guide = touch.getByRole('complementary', { name: 'Game controls' });
    const guideInView = () => guide.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight + 1;
    });
    record(game.path + ' keeps controls inside the mobile viewport', await guideInView());


    if (game.path === 'tunis') {
      await touch.getByRole('button', { name: 'Explore the city on foot' }).tap();
      const enter = touch.getByRole('button', { name: 'Enter district' });
      await enter.tap();
      await touch.getByRole('heading', { name: /Petite Sicile/ }).waitFor();
      await touch.locator('#world-map-button').tap();
      await touch.getByRole('heading', { name: 'WORLD MAP' }).waitFor();
      record('Tunis free roam enters and exits Petite Sicile by touch', true);

      for (const name of ['Gammarth', 'La Marsa', 'Sidi Bou Said', 'Carthage', 'Le Kram', 'Relais']) {
        if (name === 'Gammarth') await touch.getByRole('button', { name: /Gammarth/ }).tap();
        else await touch.getByRole('button', { name: new RegExp(name === 'Sidi Bou Said' ? 'Sidi B' : name) }).tap();
        await touch.getByRole('heading', { name: new RegExp(name) }).waitFor();
        await touch.locator('#world-map-button').tap();
        await touch.getByRole('heading', { name: 'WORLD MAP' }).waitFor();
        record('Tunis touch round trip: ' + name, true);
      }
    }
    if (game.path === 'tunis') {
      await touch.getByRole('button', { name: 'Djerba island' }).tap();
      await touch.getByRole('button', { name: /Houmt Souk/ }).tap();
      await touch.getByRole('button', { name: 'Market courier', exact: true }).tap();
      await acknowledge(touch);
      const market = touch.getByRole('dialog', { name: 'Market courier' });
      const marketBoard = market.locator('canvas');
      await marketBoard.waitFor();
      let x = 1;
      let y = 8;
      for (const move of 'UURRUULLUUURRRRRRRRRRRLLLDDLLRRDDDDDRRRR') {
        const [key, dx, dy] = { R: ['ArrowRight', 1, 0], L: ['ArrowLeft', -1, 0], D: ['ArrowDown', 0, 1], U: ['ArrowUp', 0, -1] }[move];
        x += dx;
        y += dy;
        await touch.keyboard.down(key);
        try {
          await market.locator(`canvas[data-x="${x}"][data-y="${y}"]`).waitFor({ timeout: 2000 });
        } finally {
          await touch.keyboard.up(key);
        }
      }
      await market.getByText('Exit reached! Your result was saved.').waitFor();
      await market.getByRole('button', { name: 'Back to the map' }).tap();
      await touch.getByText('Route stamped in your journal.').waitFor();
      record('Djerba market route can be entered by touch, won by keyboard and saved', true);
      await touch.getByRole('button', { name: 'Island map', exact: true }).tap();
      await touch.getByRole('button', { name: /Guellala/ }).tap();
      await touch.getByRole('button', { name: 'Shape a pot' }).tap();
      await acknowledge(touch);
      const pottery = touch.getByRole('dialog', { name: 'Guellala pottery workshop' });
      const setShape = pottery.getByRole('button', { name: 'Set shape' });
      for (let index = 0; index < 3; index += 1) await setShape.tap();
      await pottery.getByText('The clay dried. Start with a fresh lump.').waitFor();
      await pottery.getByRole('button', { name: 'Try fresh clay' }).tap();
      const width = pottery.getByRole('slider');
      for (const target of [44, 92, 60]) {
        await width.focus();
        const current = Number(await width.inputValue());
        const arrow = current < target ? 'ArrowRight' : 'ArrowLeft';
        for (let index = 0; index < Math.abs(current - target) / 2; index += 1) await touch.keyboard.press(arrow);
        await setShape.tap();
      }
      await pottery.getByText('Pot finished. Guellala stamp saved.').waitFor();
      await pottery.getByRole('button', { name: 'Back to Guellala' }).tap();
      await touch.getByText('Guellala stamp collected.').waitFor();
      record('Guellala pottery fails, resets, and saves a finished pot', true);
      await touch.getByRole('button', { name: 'Island map', exact: true }).tap();
      await touch.getByRole('button', { name: /Hands & Plants/ }).tap();
      const wedding = touch.getByRole('dialog', { name: 'Thirty seconds to the wedding' });
      for (const [label, choice] of [['Offer a discount', 'discount'], ['Charge double', 'double'], ['Make it free', 'free']]) {
        await touch.getByRole('button', { name: 'Wedding bouquet challenge' }).tap();
        await acknowledge(touch);
        await wedding.getByRole('button', { name: 'Start the 30-second timer' }).tap();
        for (const [part, value] of [['Flower', 'jasmine'], ['Foliage', 'olive'], ['Wrap', 'cloth'], ['Ribbon', 'gold']]) {
          await wedding.getByRole('combobox', { name: part }).selectOption(value);
        }
        await wedding.getByLabel('Bouquet preview: jasmine, olive, cloth, gold').waitFor();
        await wedding.getByRole('button', { name: 'Present the bouquet' }).tap();
        await wedding.getByRole('button', { name: label, exact: true }).tap();
        const saved = await touch.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).djerba.quests.wedding);
        record('Wedding bouquet outcome is saved: ' + choice, saved === choice);
        await wedding.getByRole('button', { name: 'Back to the flower shop' }).tap();
      }

      await touch.getByRole('button', { name: 'Make a bouquet' }).tap();
      await acknowledge(touch);
      const check = touch.getByRole('button', { name: 'Check the bouquet' });
      await check.tap();
      await touch.getByText(/Not this one/).waitFor();
      for (const ingredient of ['jasmine', 'olive', 'paper', 'mint']) {
        await touch.getByRole('button', { name: ingredient, exact: true }).tap();
      }
      await check.tap();
      await touch.getByText(/The bouquet is in the bag/).waitFor();
      record('Djerba bouquet can be completed only once per order', await check.isDisabled());
      await touch.getByRole('button', { name: 'Back to the shop' }).tap();
      await touch.getByRole('button', { name: 'Deliver by bicycle' }).waitFor();
      await touch.getByRole('button', { name: 'Island map' }).tap();
      await touch.getByRole('button', { name: 'Mainland map' }).tap();
      await touch.getByRole('heading', { name: 'WORLD MAP' }).waitFor();
      record('Tunis touch round trip: Djerba', true);
      await touch.getByRole('button', { name: '← Journal', exact: true }).tap();
      await touch.getByRole('button', { name: 'Quit without saving', exact: true }).tap();
      await touch.waitForURL('**/journal.html');
      const journalCard = touch.locator('article.city.tunis');
      await journalCard.getByRole('heading', { name: 'Love Tunis' }).waitFor();
      await journalCard.locator('summary').click();
      await journalCard.locator('a[href="tunis/index.html"]').waitFor();
      record('Love Tunis returns to the Journal by touch', true);
    }
    if (game.path === 'arcades') {
      const map = touch.locator('#btn-map');
      const panel = touch.locator('#panel');
      for (const name of ['Trg Republike', 'Zemun', 'DIMM', 'Drugstore', 'Studio', 'Čukarica', 'Gardoš']) {
        if (await map.isVisible()) await map.tap();
        await panel.getByRole('button', { name: '🔓 ' + name, exact: true }).tap();
        if (name === 'Gardoš') await acknowledge(touch);
        const expected = name === 'Gardoš' ? 'Tower Climb' : 'Arrived:';
        await touch.getByRole('status').filter({ hasText: expected }).waitFor();
        if (name === 'Gardoš') {
          await map.tap();
          await panel.getByRole('button', { name: '🔓 Trg Republike', exact: true }).waitFor();
        }
        record('Belgrade touch map: ' + name, true);
      }
    }
    await touch.close();
  }

  for (const [path, wantedName, otherName] of [
    ['tunis', /^Zoufreya\./, /^Zoufri\./],
    ['arcades', /^Vuk\./, /^Nika\./]
  ]) {
    const touch = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 960, height: 840 } });
    await touch.goto(base + '/' + path + '/index.html');
    await touch.getByRole('button', { name: 'SOUND OFF', exact: true }).tap();
    await touch.locator('.gsb-play').tap();
    const wanted = touch.getByRole('button', { name: wantedName });
    const other = touch.getByRole('button', { name: otherName });
    await wanted.tap();
    const bounds = await other.boundingBox();
    await touch.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    record(path + ' keeps the first character selected after a rapid tap on a different portrait',
      await wanted.getAttribute('aria-pressed') === 'true' && await other.getAttribute('aria-pressed') === 'false');
    await touch.close();
  }

  const crossing = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await boot(crossing, base + '/arcades/index.html');
  await chooseCharacter(crossing, 0, 'Nika', 'mouse');
  await crossing.getByRole('button', { name: 'Side view', exact: true }).tap();
  const left = crossing.getByRole('button', { name: 'Walk left', exact: true });
  const side = crossing.locator('#panel canvas[data-map-view="side"]');
  await side.waitFor();
  // On a coarse pointer the walk buttons are hidden. Dragging the map walks.
  let release = async () => {};
  if (await left.count()) {
    await left.evaluate((button) => button.scrollIntoView({ block: 'center' }));
    const buttonBounds = await left.boundingBox();
    const crossingInput = await crossing.context().newCDPSession(crossing);
    const touchPoint = { x: buttonBounds.x + buttonBounds.width / 2, y: buttonBounds.y + buttonBounds.height / 2 };
    await crossingInput.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touchPoint] });
    release = () => crossingInput.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    const box = await side.boundingBox();
    const start = { x: box.x + box.width * 0.72, y: box.y + box.height * 0.6 };
    await crossing.mouse.move(start.x, start.y);
    await crossing.mouse.down();
    await crossing.mouse.move(start.x - 100, start.y, { steps: 8 });
    release = () => crossing.mouse.up();
  }
  try {
    await crossing.getByText(/Sava · cross to the east bank\. Walk to a marked entrance/).waitFor();
    record('Belgrade can walk across the Sava by holding touch', await crossing.getByRole('button', { name: 'Enter nearby place' }).isDisabled());
    await crossing.waitForFunction(() => Number(document.querySelector('#panel canvas').dataset.x) < 382);
  } finally {
    await release();
  }
  await crossing.getByRole('button', { name: 'Enter nearby place' }).tap();
  await crossing.getByRole('status').filter({ hasText: 'Arrived: Zemun' }).waitFor();
  await crossing.locator('#btn-map').tap();
  await crossing.locator('[data-map-view="overview"]').waitFor();
  await crossing.getByRole('button', { name: 'Side view', exact: true }).tap();
  await crossing.getByText('Zemun · Danube quay. 🔓 Zemun.', { exact: true }).waitFor();
  record('Belgrade enters Zemun by touch and returns to its map entrance', true);
  await crossing.close();

  const escape = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  await escape.addInitScript(() => {
    if (!localStorage.getItem('girvinia.belgrade.v1')) {
      localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
        schema: 1, character: 'nika', room: 'drugstore', px: 399, py: 167,
        hearts: 5, items: [{ id: 'potion', qty: 1 }]
      }));
    }
  });
  await escape.goto(base + '/arcades/index.html');
  await escape.getByRole('button', { name: 'SOUND OFF', exact: true }).tap();
  await escape.locator('.gsb-play').tap();
  await escape.getByRole('button', { name: /Continue as/ }).tap();
  await dismissStory(escape);
  await escape.keyboard.press('Enter');
  const escapeGoal = escape.locator('dialog.gf-brief');
  await escapeGoal.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  if (!(await escapeGoal.isVisible())) await escape.getByRole('button', { name: 'Interact' }).tap();
  await acknowledge(escape);
  const leave = escape.getByRole('button', { name: 'Leave', exact: true });
  await leave.waitFor();
  await escape.getByRole('button', { name: 'Use potion' }).tap();
  const keptPotion = await escape.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1'))
    .items.some(item => item.id === 'potion' && item.qty === 1));
  record('full challenge hearts preserve the potion', keptPotion);
  const right = escape.getByRole('button', { name: 'Right', exact: true });
  await right.scrollIntoViewIfNeeded();
  const bounds = await right.boundingBox();
  const touchInput = await escape.context().newCDPSession(escape);
  await touchInput.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }]
  });
  try {
    await escape.waitForFunction(() => {
      const pixel = document.querySelector('#screen').getContext('2d').getImageData(80, 190, 1, 1).data;
      return pixel[0] === 126 && pixel[1] === 187 && pixel[2] === 137;
    }, null, { timeout: 5000 });
  } finally {
    await touchInput.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  record('Concrete Escape responds to held touch movement', true);
  await leave.focus();
  await escape.keyboard.press('Enter');
  await escape.getByRole('status').filter({ hasText: 'You leave the route' }).waitFor();
  record('Concrete Escape can be left by keyboard', true);
  await escape.locator('#btn-bag').focus();
  await escape.keyboard.press('Enter');
  await escape.getByRole('status').filter({ hasText: 'Inventory' }).waitFor();
  await escape.getByRole('button', { name: 'Back', exact: true }).focus();
  await escape.keyboard.press('Enter');
  record('Belgrade opens and closes inventory with the keyboard', true);

  await escape.keyboard.press('Enter');
  await escapeGoal.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  if (!(await escapeGoal.isVisible())) await escape.getByRole('button', { name: 'Interact' }).tap();
  await acknowledge(escape);
  await leave.waitFor();
  await escape.keyboard.down('ArrowRight');
  try {
    for (const x of [120, 213, 337]) {
      await escape.waitForFunction((x) => {
        const pixel = document.querySelector('#screen').getContext('2d').getImageData(x, 190, 1, 1).data;
        return pixel[0] === 126 && pixel[1] === 187 && pixel[2] === 137;
      }, x, { timeout: 5000 });
      await escape.keyboard.press('Space');
    }
    await escape.getByRole('status').filter({ hasText: 'Concrete Escape complete' }).waitFor();
  } finally {
    await escape.keyboard.up('ArrowRight');
  }
  const escapeSaved = await escape.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).quests.escape);
  record('Concrete Escape keyboard victory is saved', escapeSaved === 'done');
  await escape.close();

  const frequency = await browser.newPage();
  await frequency.addInitScript(() => {
    if (!localStorage.getItem('girvinia.belgrade.v1')) {
      localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
        schema: 1, character: 'nika', room: 'dimm', px: 270, py: 118
      }));
    }
  });
  await boot(frequency, base + '/arcades/index.html');
  await frequency.getByRole('button', { name: /Continue as/ }).click();
  await dismissStory(frequency);
  await frequency.keyboard.press('Enter');
  const frequencyGoal = frequency.locator('dialog.gf-brief');
  await frequencyGoal.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  if (!(await frequencyGoal.isVisible())) {
    await frequency.keyboard.press('Enter');
    await frequencyGoal.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  }
  if (!(await frequencyGoal.isVisible())) await frequency.getByRole('button', { name: 'Interact' }).click();
  await acknowledge(frequency);
  const mix = frequency.locator('#panel');
  const checkMix = mix.getByRole('button', { name: 'Check the mix' });
  await checkMix.waitFor();
  await frequency.keyboard.press('Enter');
  await frequency.getByRole('status').filter({ hasText: 'Not there yet' }).waitFor();

  for (const [index, direction] of ['Left', 'Left', 'Right'].entries()) {
    await mix.getByRole('slider').nth(index).focus();
    for (let press = 0; press < 6; press += 1) await frequency.keyboard.press('Arrow' + direction);
  }
  await frequency.waitForFunction(() => {
    const meter = [...document.querySelectorAll('#panel canvas')].find((canvas) => canvas.width === 480 && canvas.height === 90);
    if (!meter) return false;
    const ctx = meter.getContext('2d');
    const rgb = (x, y) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3).join(',');
    return rgb(80, 50) === '69,75,71' && rgb(360, 34) === '57,255,20';
  });
  record('Frequency Control bars make the puzzle playable without audio', true);
  await checkMix.focus();
  await frequency.keyboard.press('Enter');
  await frequency.getByRole('status').filter({ hasText: 'Echo unlocked' }).waitFor();
  const flags = await frequency.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).flags);
  record('Frequency Control keyboard victory is saved', flags['BL-FREQ'] === true);
  await frequency.close();

  for (const [id, done] of [
    ['nika', ['equipment', 'microphones', 'room-tone', 'noise-check']],
    ['vuk', ['equipment', 'camera', 'exposure', 'focus']]
  ]) {
    const studio = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await studio.addInitScript(({ id, done }) => {
      localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
        schema: 1, character: id, room: 'studio-reception', px: 240, py: 153,
        studio: { version: 1, id, done, line: 0, finished: false }
      }));
    }, { id, done });
    await studio.goto(base + '/arcades/index.html');
    await studio.getByRole('button', { name: 'SOUND OFF', exact: true }).tap();
    await studio.locator('.gsb-play').tap();
    await studio.getByRole('button', { name: /Continue as/ }).tap();
    await dismissStory(studio);
    await studio.keyboard.press('Enter');
    await studio.getByRole('button', { name: 'Interact', exact: true }).tap();
    const next = studio.getByRole('button', { name: 'Next line', exact: true });
    await next.waitFor();
    for (let line = 0; line < 22 && await next.isVisible(); line += 1) await next.tap();
    await studio.getByRole('button', { name: 'Stay professional', exact: true }).tap();
    await studio.getByText('Studio chapter complete. Your choice is saved.').waitFor();
    const saved = await studio.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')));
    record('studio call ending accepts and saves a touch choice for ' + id,
      saved.studio.choice === 'professional' && saved.quests.studio === 'done');
    await studio.getByRole('button', { name: 'Return to city map', exact: true }).tap();
    await studio.locator('[data-map-view="overview"]').waitFor();
    await studio.close();
  }

  const finale = await browser.newPage();
  await finale.addInitScript(() => {
    localStorage.setItem('girvinia.tunis.v1', JSON.stringify({
      character: 'Zoufri', done: ['T01', 'T08'], platform: { T15: { version: 1, done: true } }
    }));
  });
  await boot(finale, base + '/tunis/index.html');
  await finale.getByRole('button', { name: /Continue as/ }).click();
  await dismissStory(finale);
  await finale.getByRole('button', { name: 'Watch the coast at dusk' }).click();
  await finale.getByRole('heading', { name: 'THE COAST AT DUSK' }).waitFor();
  await finale.getByRole('button', { name: 'Return to map' }).click();
  await finale.getByRole('button', { name: 'Watch the coast at dusk' }).waitFor();
  record('Tunis completed save opens the coast ending and returns to the map', true);
  await finale.close();

  const drive = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await drive.goto(base + '/tunis/demo/T08-relais-run/index.html');
  await drive.clock.install();
  await acknowledge(drive);
  await drive.getByRole('button', { name: 'Start / retry' }).tap();
  await drive.clock.runFor(14000);
  await drive.getByRole('button', { name: 'Retry from checkpoint' }).waitFor();
  await drive.getByRole('button', { name: 'Retry from checkpoint' }).tap();
  const distance = () => drive.locator('#scene canvas').evaluate(canvas => Number(canvas.dataset.distance));
  record('Relais Run retries from the roadworks checkpoint', Math.abs(await distance() - 220) < 8);
  const steer = (label) => drive.getByRole('button', { name: 'Steer ' + label, exact: true }).tap();
  await steer('left');
  for (const [at, directions] of [
    [305, ['right']], [350, ['left']], [385, ['right']], [450, ['right']],
    [526, ['left', 'left']], [566, ['right']], [600, ['right']]
  ]) {
    await drive.clock.runFor(Math.max(0, (at - await distance()) / 29 * 1000));
    for (const direction of directions) await steer(direction);
  }
  await drive.clock.runFor(3000);
  await drive.getByText(/MISSION COMPLETE/).waitFor();
  record('Relais Run can finish after a touch-controlled checkpoint retry', true);
  await drive.close();

  const challenge = await browser.newPage();
  await challenge.goto(base + '/tunis/demo/T01-frequency-control/index.html');
  await acknowledge(challenge);
  await challenge.getByRole('button', { name: 'Challenge mix', exact: true }).click();
  await challenge.getByRole('button', { name: 'Check', exact: true }).click();
  await challenge.getByText(/Still to adjust: Low/).waitFor();
  for (const gains of [[-6, 0, 0], [0, -6, 0], [0, 0, 6], [-6, 0, 3], [0, -6, -3]]) {
    for (const [index, gain] of gains.entries()) {
      await challenge.getByRole('slider').nth(index).focus();
      const key = gain < 0 ? 'ArrowLeft' : 'ArrowRight';
      for (let press = 0; press < Math.abs(gain); press += 1) await challenge.keyboard.press(key);
    }
    await challenge.getByRole('button', { name: 'Check', exact: true }).click();
  }
  await challenge.getByText(/MISSION COMPLETE/).waitFor();
  record('Tunis visual mix challenge can be finished with keyboard sliders and sound off', true);
  await challenge.close();
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
if (failed.length) process.exit(1);
