import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const file = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('missing');
  }
});
await new Promise((resolve) => server.listen(8771, '127.0.0.1', resolve));
const playwright = await import(pathToFileURL('/tmp/pw/node_modules/playwright/index.mjs').href);
const browser = await playwright.chromium.launch({ headless: true });
const report = [];
const errors = [];
function note(ok, label, extra) {
  report.push({ ok, label, extra });
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + label + (extra ? ' ' + extra : ''));
}
async function boot(page) {
  await page.getByRole('button', { name: 'SOUND ON' }).click();
  await page.locator('button.gsb-play').click();
  await page.getByRole('button', { name: 'Play as Zoufreya', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.mode === 'overworld');
}
async function audio(page) {
  return page.evaluate(() => window.__girviniaAudio());
}

const clips = ['gammarth', 'la-marsa', 'sidi-bou-said', 'carthage', 'le-kram', 'la-goulette'];
for (const name of clips) {
  const response = await fetch('http://127.0.0.1:8771/tunis/audio/ambience/' + name + '.mp3');
  const bytes = response.ok ? (await response.arrayBuffer()).byteLength : 0;
  note(response.ok && bytes > 1000, 'file ' + name, response.status + ' ' + bytes);
}

const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await desktop.newPage();
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://127.0.0.1:8771/tunis/index.html');
await boot(page);
await page.waitForTimeout(700);
let sound = await audio(page);
note(sound.music === 'COAST' && sound.musicOn && sound.url === 'tone:sea' && sound.sources > 0, 'coast layers', JSON.stringify({ music: sound.music, on: sound.musicOn, url: sound.url, sources: sound.sources }));
const startX = await page.evaluate(() => document.querySelector('canvas').dataset.x);
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(500);
await page.keyboard.up('ArrowRight');
const movedX = await page.evaluate(() => document.querySelector('canvas').dataset.x);
note(Number(movedX) > Number(startX) + 8, 'keyboard move', startX + ' -> ' + movedX);
await page.keyboard.down('ArrowLeft');
await page.waitForTimeout(1800);
await page.keyboard.up('ArrowLeft');
const seaX = Number(await page.evaluate(() => document.querySelector('canvas').dataset.x));
note(seaX >= 78 && seaX < 120, 'sea collision', String(seaX));
const box = await page.locator('#scene canvas').first().boundingBox();
await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.45);
await page.waitForTimeout(700);
const mouseX = Number(await page.evaluate(() => document.querySelector('canvas').dataset.x));
note(mouseX > seaX + 10, 'mouse walk', String(mouseX));
const pad = page.getByRole('button', { name: 'Move right' });
await pad.dispatchEvent('pointerdown');
await page.waitForTimeout(400);
await pad.dispatchEvent('pointerup');
const touchX = Number(await page.evaluate(() => document.querySelector('canvas').dataset.x));
note(touchX > mouseX, 'touch pad', String(touchX));
await page.screenshot({ path: 'docs/coordination/screenshots/overworld-coast.png' });

await page.getByRole('button', { name: 'La Marsa', exact: true }).click();
await page.locator('#scene canvas').first().focus();
await page.keyboard.press('Space');
await page.waitForFunction(() => document.querySelector('h2')?.textContent === 'La Marsa');
await page.waitForTimeout(800);
sound = await audio(page);
note(sound.music === 'LMS' && sound.musicOn && String(sound.url).includes('la-marsa') && sound.sources > 0, 'marsa layers', JSON.stringify({ music: sound.music, url: sound.url, sources: sound.sources }));
const coastStill = sound.music === 'COAST';
note(!coastStill, 'district replaced coast music', sound.music);
await page.locator('#sound-toggle').click();
await page.waitForTimeout(300);
sound = await audio(page);
note(sound.allowSound === false && sound.musicOn === false && sound.sources === 0, 'sound off clears sources', JSON.stringify({ allow: sound.allowSound, on: sound.musicOn, sources: sound.sources, url: sound.url }));
await page.locator('#sound-toggle').click();
await page.waitForTimeout(800);
sound = await audio(page);
note(sound.music === 'LMS' && String(sound.url).includes('la-marsa'), 'sound on restores marsa', JSON.stringify({ music: sound.music, url: sound.url }));
await page.keyboard.press('m');
await page.waitForFunction(() => document.querySelector('canvas')?.dataset.mode === 'overworld');
await page.waitForTimeout(500);
sound = await audio(page);
note(sound.music === 'COAST' && sound.url === 'tone:sea' && !String(sound.url).includes('la-marsa'), 'map stops district bed', JSON.stringify({ music: sound.music, url: sound.url }));

for (const [label, music, bed] of [['Gammarth', 'T01', 'gammarth'], ['Sidi B. Said', 'SBS', 'sidi-bou-said'], ['Carthage', 'CAR', 'carthage'], ['Le Kram', 'KRM', 'le-kram'], ['Goulette', 'GLT', 'la-goulette'], ['Relais', 'T08', 'tone:road']]) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.locator('#scene canvas').first().focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(900);
  sound = await audio(page);
  const bedOk = bed.startsWith('tone:') ? sound.url === bed : String(sound.url).includes(bed);
  note(sound.music === music && sound.musicOn && bedOk && sound.sources > 0, label + ' layers', JSON.stringify({ music: sound.music, url: sound.url, sources: sound.sources }));
  await page.keyboard.press('m');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.mode === 'overworld');
  await page.waitForTimeout(250);
}

await page.getByRole('button', { name: 'Djerba island' }).click();
await page.waitForTimeout(600);
sound = await audio(page);
note(sound.music === 'DJB' && sound.url === 'tone:island' && sound.sources > 0, 'djerba layers', JSON.stringify({ music: sound.music, url: sound.url, sources: sound.sources }));
await page.getByRole('button', { name: 'Mainland map' }).click();
await page.waitForFunction(() => document.querySelector('canvas')?.dataset.mode === 'overworld');
await page.waitForTimeout(400);
sound = await audio(page);
note(sound.music === 'COAST' && sound.url === 'tone:sea', 'ferry return', JSON.stringify({ music: sound.music, url: sound.url }));

await page.keyboard.press('Escape');
await page.waitForTimeout(300);
sound = await audio(page);
note(sound.holdQuiet === true && sound.musicOn === false && sound.sources === 0, 'pause silences', JSON.stringify({ hold: sound.holdQuiet, on: sound.musicOn, sources: sound.sources }));
await page.getByRole('button', { name: 'Play', exact: true }).click();
await page.waitForTimeout(500);
sound = await audio(page);
note(sound.holdQuiet === false && sound.music === 'COAST' && sound.url === 'tone:sea', 'pause resume restores coast', JSON.stringify({ music: sound.music, url: sound.url, hold: sound.holdQuiet }));

await page.getByRole('button', { name: 'La Marsa', exact: true }).click();
await page.locator('#scene canvas').first().focus();
await page.keyboard.down('ArrowDown');
await page.waitForFunction(() => (document.querySelector('#scene canvas')?.dataset.cue || '').includes('talk'), null, { timeout: 4000 });
await page.keyboard.up('ArrowDown');
await page.keyboard.press('Space');
await page.waitForTimeout(200);
const talked = await page.evaluate(() => document.body.innerText.includes('blue doors'));
note(talked, 'npc line', String(talked));
sound = await audio(page);
note(sound.steps > 0 && sound.gains.sfx > 0, 'step sfx', JSON.stringify({ steps: sound.steps, sfx: sound.gains && sound.gains.sfx }));

const tablet = await browser.newContext({ viewport: { width: 768, height: 1024 }, hasTouch: true });
const tab = await tablet.newPage();
await tab.goto('http://127.0.0.1:8771/tunis/index.html');
await boot(tab);
const tabBox = await tab.locator('#scene canvas').first().boundingBox();
note(Boolean(tabBox && tabBox.width > 300 && tabBox.width <= 768), 'tablet canvas', JSON.stringify(tabBox));
await tab.screenshot({ path: 'docs/coordination/screenshots/overworld-tablet.png' });
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const small = await phone.newPage();
await small.goto('http://127.0.0.1:8771/tunis/index.html');
await boot(small);
const phoneBox = await small.locator('#scene canvas').first().boundingBox();
note(Boolean(phoneBox && phoneBox.width > 200 && phoneBox.width <= 390), 'phone canvas', JSON.stringify(phoneBox));
await small.screenshot({ path: 'docs/coordination/screenshots/overworld-phone.png' });
note(errors.length === 0, 'console clean', errors.join(' | '));
await browser.close();
server.close();
if (report.some((row) => !row.ok)) process.exitCode = 1;
