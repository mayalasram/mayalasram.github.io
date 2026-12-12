import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const COMMIT = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const file = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('missing'); }
});
const base = await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve('http://127.0.0.1:' + server.address().port)));
const playwright = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await playwright.chromium.launch({ headless: true });
const report = [];
function note(ok, label, extra) {
  report.push({ ok, label, extra });
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + label + (extra ? ' ' + extra : ''));
}
async function boot(page, sound) {
  await page.getByRole('button', { name: sound, exact: true }).click();
  await page.locator('button.gsb-play').click();
  await page.waitForSelector('.cast-card');
}
const phone = { viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile' };

const phoneCtx = await browser.newContext(phone);
const page = await phoneCtx.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push('tunis ' + error.message));
await page.goto(`${base}/tunis/index.html`);
await boot(page, 'SOUND ON');
const portrait = page.getByRole('button', { name: /Zoufreya/ }).first();
const spot = await portrait.boundingBox();
await page.touchscreen.tap(spot.x + 30, spot.y + 30);
await page.waitForTimeout(120);
await page.touchscreen.tap(spot.x + 30, spot.y + 30);
await page.waitForTimeout(500);
const doubled = await page.evaluate(() => ({
  map: document.querySelector('h2')?.textContent || '',
  playing: (document.body.innerText.match(/Playing as [^\n.]+/) || [''])[0],
  pressed: document.querySelector('.cast-card[aria-pressed="true"]')?.getAttribute('aria-label') || ''
}));
note(/Playing as Zoufreya/.test(doubled.playing) || doubled.map === 'WORLD MAP' && /Zoufreya/.test(doubled.playing), 'double tap keeps Zoufreya', JSON.stringify(doubled));

const custom = await phoneCtx.newPage();
await custom.goto(`${base}/tunis/index.html`);
await boot(custom, 'SOUND OFF');
await custom.getByRole('button', { name: /Zoufri/ }).first().tap();
await custom.locator('#cast-display-name').fill('Sami');
const start = custom.getByRole('button', { name: 'Start as Sami' });
const startBox = await start.boundingBox();
note(Boolean(startBox && startBox.y >= 0 && startBox.y + startBox.height <= 640), 'start button inside phone viewport', JSON.stringify(startBox));
await start.tap();
await custom.waitForTimeout(400);
const shown = await custom.evaluate(() => (document.body.innerText.match(/Playing as [^\n.]+/) || ['missing'])[0]);
note(shown === 'Playing as Sami', 'custom name on the map', shown);
await custom.reload();
await boot(custom, 'SOUND ON');
await custom.getByRole('button', { name: 'Continue as Sami' }).tap();
await custom.waitForTimeout(400);
const kept = await custom.evaluate(() => (document.body.innerText.match(/Playing as [^\n.]+/) || ['missing'])[0]);
note(kept === 'Playing as Sami', 'reload keeps Sami', kept);

const oldCtx = await browser.newContext(phone);
await oldCtx.addInitScript(() => {
  localStorage.setItem('girvinia.tunis.v1', JSON.stringify({
    character: 'Zoufreya', introSeen: true, names: { Zoufreya: 'Leila' }, items: ['tea-glass'], done: [], focus: 'LMS'
  }));
});
const old = await oldCtx.newPage();
await old.goto(`${base}/tunis/index.html`);
await boot(old, 'SOUND OFF');
await old.getByRole('button', { name: 'Continue as Leila' }).tap();
await old.waitForTimeout(400);
const legacy = await old.evaluate(() => (document.body.innerText.match(/Playing as [^\n.]+/) || ['missing'])[0] + ' | ' + (document.body.innerText.includes('tea glass') ? 'tea glass' : 'no item'));
note(legacy.startsWith('Playing as Leila') && legacy.includes('tea glass'), 'old save continue', legacy);

const places = ['Gammarth', 'La Marsa', 'Sidi B. Said', 'Carthage', 'Le Kram', 'Petite Sicile', 'Relais'];
for (const name of places) {
  const placeButton = old.getByRole('button', { name: name, exact: true });
  if (await placeButton.count() === 0) {
    const labels = await old.evaluate(() => [...document.querySelectorAll('button')].map((node) => node.textContent.trim()).join(' | '));
    note(false, 'tunis touch ' + name, 'missing button. have: ' + labels.slice(0, 300));
    continue;
  }
  await placeButton.scrollIntoViewIfNeeded();
  await placeButton.tap();
  await old.waitForTimeout(400);
  const heading = await old.evaluate(() => document.querySelector('h2')?.textContent || '');
  const back = await old.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((node) => /map/i.test(node.textContent));
    return button ? button.textContent : '';
  });
  await old.keyboard.press('m');
  await old.waitForTimeout(300);
  const returned = await old.evaluate(() => document.querySelector('h2')?.textContent || '');
  note(heading.length > 0 && returned === 'WORLD MAP', 'tunis touch ' + name, heading + ' -> ' + returned + ' back:' + back);
}
await old.getByRole('button', { name: 'Inventory' }).tap();
const glass = old.locator('.inventory-card', { hasText: 'tea glass' });
await glass.tap();
const inspected = await glass.innerText();
const stillHeld = await old.evaluate(() => JSON.parse(localStorage.getItem('girvinia.tunis.v1')).items.includes('tea-glass'));
note(/Still in the bag/.test(inspected) && stillHeld, 'tunis inspect keepsake', inspected.replace(/\n/g, ' '));

await old.getByRole('button', { name: 'Djerba island' }).tap();
await old.waitForTimeout(400);
const djerba = await old.evaluate(() => document.querySelector('h2')?.textContent || '');
await old.getByRole('button', { name: 'Mainland map' }).tap();
await old.waitForTimeout(300);
const mainland = await old.evaluate(() => document.querySelector('h2')?.textContent || '');
note(mainland === 'WORLD MAP', 'djerba return', djerba + ' -> ' + mainland);
await old.getByRole('button', { name: 'Explore the city on foot' }).tap();
await old.waitForTimeout(400);
const before = await old.evaluate(() => Number(document.querySelector('#scene canvas').dataset.x));
await old.keyboard.down('q');
await old.waitForTimeout(220);
await old.keyboard.up('q');
const afterQ = await old.evaluate(() => Number(document.querySelector('#scene canvas').dataset.x));
await old.keyboard.down('d');
await old.waitForTimeout(220);
await old.keyboard.up('d');
const afterD = await old.evaluate(() => Number(document.querySelector('#scene canvas').dataset.x));
const right = old.getByRole('button', { name: '→', exact: true });
await right.dispatchEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true });
await old.waitForTimeout(280);
await right.dispatchEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true });
await old.waitForTimeout(40);
const afterHold = await old.evaluate(() => Number(document.querySelector('#scene canvas').dataset.x));
const dock = await old.locator('#scene .play-dock').boundingBox();
const picture = await old.locator('#scene canvas').boundingBox();
note(afterQ < before && afterD > afterQ, 'overworld ZQSD', JSON.stringify({ before, afterQ, afterD }));
note(afterHold > afterD && dock && dock.y >= 0 && dock.y + dock.height <= 641 && picture.y + picture.height <= dock.y + 4, 'overworld touch hold and dock', JSON.stringify({ afterHold, dock, picture }));
const roam = await old.evaluate(() => document.querySelector('canvas')?.getAttribute('aria-label') || document.querySelector('h2')?.textContent || '');
await old.keyboard.press('Escape');
await old.waitForTimeout(200);
const paused = await old.evaluate(() => Boolean(document.querySelector('#shell-pause')));
await old.getByRole('button', { name: 'Play', exact: true }).tap();
note(roam.length > 0 && paused, 'overworld and pause', roam.slice(0, 80) + ' paused=' + paused);

const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const keys = await desk.newPage();
keys.on('pageerror', (error) => errors.push('belgrade ' + error.message));
await keys.goto(`${base}/arcades/index.html`);
await boot(keys, 'SOUND OFF');
await keys.keyboard.press('ArrowRight');
await keys.keyboard.press('Enter');
await keys.locator('#cast-display-name').fill('Vera');
await keys.keyboard.press('Enter');
await keys.waitForTimeout(500);
const belgrade = await keys.evaluate(() => (document.body.innerText.match(/Vera|Vuk|Nika/) || ['none'])[0] + ' | ' + (document.querySelector('#screen')?.dataset.room || ''));
note(/Vera/.test(belgrade), 'belgrade keyboard custom name', belgrade);
const help = await keys.locator('#status').innerText();
const pad = await keys.locator('#pad').boundingBox();
note(/ZQSD/.test(help) && pad && pad.height >= 44, 'belgrade controls visible', help.slice(0, 90));
await keys.keyboard.press('m');
await keys.waitForTimeout(300);
const mapLabel = await keys.locator('canvas[aria-label*="Belgrade map"]').getAttribute('aria-label');
const mapHidesStreet = await keys.evaluate(() => document.querySelector('.stage').hidden);
note(Boolean(mapLabel) && mapHidesStreet, 'belgrade map key hides the street', mapLabel || '');
for (const name of ['Zemun', 'DIMM', 'Drugstore', 'Studio', 'Čukarica', 'Gardoš', 'Trg Republike']) {
  await keys.getByRole('button', { name, exact: true }).click();
  await keys.waitForTimeout(300);
  const arrived = await keys.evaluate((place) => ({
    shown: document.querySelector('.stage').hidden === false,
    line: document.querySelector('#status')?.textContent || '',
    room: JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).room
  }), name);
  await keys.keyboard.press('m');
  await keys.waitForTimeout(200);
  const backOnMap = await keys.evaluate(() => document.querySelector('.stage').hidden === true);
  const keptRoom = await keys.evaluate(() => JSON.parse(localStorage.getItem('girvinia.belgrade.v1')).room);
  const entered = name === 'Gardoš' ? /Tower Climb/.test(arrived.line) : arrived.room.length > 0 && arrived.line.length > 0;
  note(arrived.shown && backOnMap && keptRoom === arrived.room && entered, 'belgrade keyboard ' + name, JSON.stringify(arrived) + ' map=' + backOnMap);
}

const healCtx = await browser.newContext(phone);
await healCtx.addInitScript(() => {
  if (sessionStorage.getItem('potion-seeded')) return;
  sessionStorage.setItem('potion-seeded', 'yes');
  localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
    schema: 1, character: 'nika', names: { nika: 'Vera' }, room: 'trg', hearts: 2, maxHearts: 5,
    items: [{ id: 'potion', qty: 1 }], quickItems: ['potion'], seenIntro: { nika: true, vuk: true }
  }));
});
const heal = await healCtx.newPage();
heal.on('pageerror', (error) => errors.push('potion ' + error.message));
await heal.goto(`${base}/arcades/index.html`);
await boot(heal, 'SOUND OFF');
await heal.getByRole('button', { name: 'Continue as Vera' }).tap();
await heal.waitForTimeout(400);
await heal.getByRole('button', { name: /Potion/ }).tap();
await heal.waitForTimeout(200);
const healed = await heal.evaluate(() => {
  const saved = JSON.parse(localStorage.getItem('girvinia.belgrade.v1'));
  return { hearts: saved.hearts, qty: (saved.items.find((item) => item.id === 'potion') || {}).qty || 0, line: document.querySelector('#status').textContent };
});
await heal.reload();
await boot(heal, 'SOUND ON');
await heal.getByRole('button', { name: 'Continue as Vera' }).tap();
await heal.waitForTimeout(300);
const reloaded = await heal.evaluate(() => {
  const saved = JSON.parse(localStorage.getItem('girvinia.belgrade.v1'));
  return { hearts: saved.hearts, qty: (saved.items.find((item) => item.id === 'potion') || {}).qty || 0 };
});
note(healed.hearts === 3 && healed.qty === 0 && /One heart restored/.test(healed.line) && reloaded.hearts === 3 && reloaded.qty === 0, 'belgrade potion use and reload', JSON.stringify({ healed, reloaded }));

note(errors.length === 0, 'console', errors.join(' | '));
console.log('COMMIT ' + COMMIT);
console.log('BROWSER chromium headless');
await browser.close();
server.close();
if (report.some((row) => !row.ok)) process.exitCode = 1;
