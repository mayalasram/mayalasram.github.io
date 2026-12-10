import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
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
await new Promise((resolve) => server.listen(8765, '127.0.0.1', resolve));

const playwright = await import(pathToFileURL('/tmp/pw/node_modules/playwright/index.mjs').href);
const browser = await playwright.chromium.launch({ headless: true });
const report = [];
function note(ok, label, extra) { report.push({ ok, label, extra }); console.log((ok ? 'PASS' : 'FAIL') + ' ' + label + (extra ? ' ' + extra : '')); }

async function boot(page) {
  await page.getByRole('button', { name: 'SOUND ON' }).click();
  await page.locator('button.gsb-play').click();
}

async function frames(page, canvas) {
  const times = await page.evaluate((sel) => new Promise((resolve) => {
    const node = document.querySelector(sel);
    const samples = [];
    let last = performance.now();
    let count = 0;
    function tick(now) {
      samples.push(now - last);
      last = now;
      count += 1;
      if (count < 30) requestAnimationFrame(tick);
      else resolve(samples);
    }
    requestAnimationFrame(tick);
    node.getBoundingClientRect();
  }), canvas);
  const average = times.reduce((sum, value) => sum + value, 0) / times.length;
  return average;
}

const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const belgrade = await desktop.newPage();
const errors = [];
belgrade.on('pageerror', (error) => errors.push(error.message));
await belgrade.addInitScript(() => {
  localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
    schema: 1, character: 'nika', room: 'novi', px: -1, py: -1,
    hearts: 5, maxHearts: 5, items: [], flags: {},
    settings: { music: 0.8, ambience: 0.8, sfx: 0.8, mute: false, reduced: false },
    seenIntro: { nika: true, vuk: false }
  }));
});
await belgrade.goto('http://127.0.0.1:8765/arcades/index.html');
await boot(belgrade);
await belgrade.getByRole('button', { name: 'Continue as nika', exact: true }).click();
await belgrade.waitForFunction(() => document.querySelector('#screen')?.dataset.pilot === 'novi-beograd', null, { timeout: 8000 });
await belgrade.waitForTimeout(1200);
await belgrade.keyboard.down('ArrowRight');
await belgrade.waitForTimeout(700);
await belgrade.keyboard.up('ArrowRight');
const novi = await belgrade.evaluate(() => ({
  pilot: document.querySelector('#screen').dataset.pilot,
  climate: document.querySelector('#screen').dataset.climate,
  audio: window.__girviniaAudio ? window.__girviniaAudio() : null,
  stageHidden: document.querySelector('.stage')?.hidden || false
}));
await belgrade.screenshot({ path: 'docs/coordination/screenshots/pilot-novi-beograd.png' });
note(novi.pilot === 'novi-beograd' && novi.climate === 'night:rain', 'novi plate', JSON.stringify({ pilot: novi.pilot, climate: novi.climate }));
const music = novi.audio && novi.audio.musicOn && novi.audio.musicLevel > 0.008;
const rain = novi.audio && novi.audio.rainLevel > 0.008 && novi.audio.gains && novi.audio.gains.ambience > 0;
const splash = novi.audio && novi.audio.splashAt > 0;
note(Boolean(music), 'novi music energy', JSON.stringify({ musicOn: novi.audio && novi.audio.musicOn, musicLevel: novi.audio && novi.audio.musicLevel, state: novi.audio && novi.audio.state }));
note(Boolean(rain), 'novi rain energy', JSON.stringify({ rainLevel: novi.audio && novi.audio.rainLevel, ambience: novi.audio && novi.audio.gains && novi.audio.gains.ambience }));
note(Boolean(splash), 'novi splash sfx', JSON.stringify({ splashAt: novi.audio && novi.audio.splashAt }));
const noviFrame = await frames(belgrade, '#screen');
note(noviFrame < 32, 'novi frame', noviFrame.toFixed(1) + 'ms');

const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
const small = await phone.newPage();
await small.addInitScript(() => {
  localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
    schema: 1, character: 'nika', room: 'novi', px: -1, py: -1, hearts: 5, items: [], flags: {},
    settings: { music: 0.8, ambience: 0.8, sfx: 0.8, mute: false }, seenIntro: { nika: true, vuk: false }
  }));
});
await small.goto('http://127.0.0.1:8765/arcades/index.html');
await boot(small);
await small.getByRole('button', { name: 'Continue as nika', exact: true }).click();
await small.waitForFunction(() => document.querySelector('#screen')?.dataset.pilot === 'novi-beograd');
const box = await small.locator('#screen').boundingBox();
note(Boolean(box && box.width > 200 && box.width <= 390), 'novi phone width', JSON.stringify(box));
await small.screenshot({ path: 'docs/coordination/screenshots/pilot-novi-phone.png' });

const tunis = await desktop.newPage();
tunis.on('pageerror', (error) => errors.push('tunis ' + error.message));
await tunis.goto('http://127.0.0.1:8765/tunis/index.html');
await boot(tunis);
await tunis.getByRole('button', { name: 'Play as Zoufreya', exact: true }).click();
await tunis.getByRole('button', { name: 'La Marsa' }).click();
await tunis.waitForFunction(() => document.querySelector('canvas')?.dataset.pilot === 'la-marsa', null, { timeout: 8000 });
await tunis.waitForTimeout(1500);
await tunis.keyboard.down('ArrowRight');
await tunis.waitForTimeout(800);
await tunis.keyboard.up('ArrowRight');
const marsa = await tunis.evaluate(() => {
  const canvas = document.querySelector('canvas');
  return { pilot: canvas.dataset.pilot, climate: canvas.dataset.climate, audio: window.__girviniaAudio ? window.__girviniaAudio() : null };
});
await tunis.screenshot({ path: 'docs/coordination/screenshots/pilot-la-marsa.png' });
note(marsa.pilot === 'la-marsa' && marsa.climate === 'afternoon:clear', 'marsa plate', JSON.stringify({ pilot: marsa.pilot, climate: marsa.climate }));
note(Boolean(marsa.audio && marsa.audio.music === 'LMS' && marsa.audio.musicVoices >= 2 && marsa.audio.musicLevel > 0.008), 'marsa music', JSON.stringify({ music: marsa.audio && marsa.audio.music, voices: marsa.audio && marsa.audio.musicVoices, level: marsa.audio && marsa.audio.musicLevel }));
note(Boolean(marsa.audio && marsa.audio.sources > 0 && String(marsa.audio.url).includes('la-marsa')), 'marsa ambience clip', JSON.stringify({ sources: marsa.audio && marsa.audio.sources, url: marsa.audio && marsa.audio.url }));
note(Boolean(marsa.audio && marsa.audio.steps > 0 && marsa.audio.gains && marsa.audio.gains.sfx > 0), 'marsa step sfx', JSON.stringify({ steps: marsa.audio && marsa.audio.steps, sfx: marsa.audio && marsa.audio.gains && marsa.audio.gains.sfx }));
const marsaFrame = await frames(tunis, 'canvas');
note(marsaFrame < 32, 'marsa frame', marsaFrame.toFixed(1) + 'ms');

const reduced = await browser.newContext({ viewport: { width: 1100, height: 700 }, reducedMotion: 'reduce' });
const still = await reduced.newPage();
await still.addInitScript(() => {
  localStorage.setItem('girvinia.belgrade.v1', JSON.stringify({
    schema: 1, character: 'nika', room: 'novi', px: -1, py: -1, hearts: 5, items: [], flags: {},
    settings: { music: 0.8, ambience: 0.8, sfx: 0.8, mute: false }, seenIntro: { nika: true, vuk: false }
  }));
});
await still.goto('http://127.0.0.1:8765/arcades/index.html');
await boot(still);
await still.getByRole('button', { name: 'Continue as nika', exact: true }).click();
await still.waitForFunction(() => document.querySelector('#screen')?.dataset.pilot === 'novi-beograd');
await still.screenshot({ path: 'docs/coordination/screenshots/pilot-novi-reduced.png' });
note(true, 'novi reduced-motion screenshot', 'saved');
note(errors.length === 0, 'console clean', errors.join(' | '));

await browser.close();
server.close();
const failed = report.filter((row) => !row.ok);
if (failed.length) process.exitCode = 1;
