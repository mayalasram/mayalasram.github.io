import { collectPickup } from './save.js';
import { createActor } from '../../shared/characters/sprites.js';
import { drawCast, drawItem, drawProp } from './sprites.js';
import { contour, speechBubble } from '../../assets/speech.js';
import { createBelgradeStreet } from './street-life.js';
import { publishClimate, sampleClimate } from '../../shared/render/climate.js';
import { blitPlate, paintFront, paintWeather } from '../../shared/render/plates.js';
import { paintBelgradePlate } from '../../shared/render/belgrade-art.js';
import { paintNoviFront, paintNoviPlate } from '../../shared/render/pilots.js';
import { syncWeatherBed } from '../../shared/render/weather-bed.js';

const GRAIN = Array.from({ length: 70 }, (_, i) => [(i * 97) % 480, (i * 53) % 256, (i * 17) % 5]);

function solidAt(scene, x, y) {
  const col = Math.floor(x / 16);
  const row = Math.floor(y / 16);
  if (row < 0 || col < 0 || row >= scene.rows.length || col >= scene.rows[0].length) return true;
  const cell = scene.rows[row][col];
  return cell === '#' || cell === '~';
}

function blocked(scene, x, y) {
  return [[-6, -8], [6, -8], [-6, 0], [6, 0]].some(([dx, dy]) => solidAt(scene, x + dx, y + dy));
}

export function mountWorld(opts) {
  const canvas = opts.canvas;
  const g = canvas.getContext('2d');
  const scene = () => opts.content.scenes[opts.state.room];
  let px = opts.state.px >= 0 ? opts.state.px : scene().spawn[0];
  let py = opts.state.py >= 0 ? opts.state.py : scene().spawn[1];
  if (!Number.isFinite(px) || !Number.isFinite(py) || blocked(scene(), px, py) || px<12 || px>468 || py<20 || py>246) {
    [px,py]=scene().spawn;
    opts.state.px=px;opts.state.py=py;
  }
  let walk = 0;
  let last = 0;
  let flash = 0;
  let depart = null;
  let grateHeld = false;
  const hintedOpenings = new Set();
  let raf = 0;
  let posed = 'idle';
  let vx = 0, vy = 0, facing = 1;
  const npcActors = new Map();
  const actor = createActor(opts.state.character === 'vuk' ? 'vuk' : 'nika');
  const street = createBelgradeStreet(opts.state);

  function place(room) {
    vx = vy = 0;
    opts.state.room = room;
    const next = opts.content.scenes[room];
    px = next.spawn[0];
    py = next.spawn[1];
    opts.state.px = px;
    opts.state.py = py;
  }

  function step(dt) {
    const intent = opts.input.intent();
    const speed = opts.content.balance.moveSpeed;
    const blend = 1 - Math.exp(-20 * dt);
    const norm = Math.hypot(intent.x,intent.y) || 1;
    vx += (intent.x / norm * speed - vx) * blend;
    vy += (intent.y / norm * speed - vy) * blend;
    if (intent.x || intent.y) { actor.face(intent.x,intent.y); facing = intent.x < 0 ? -1 : 1; }
    if (opts.state.room === 'novi' && opts.audio && opts.audio.splash && Math.hypot(vx, vy) > 28) opts.audio.splash();
    const nx = Math.max(12, Math.min(468, px + vx * dt));
    const ny = Math.max(20, Math.min(246, py + vy * dt));
    if (!blocked(scene(), nx, py)) px = nx; else vx = 0;
    if (!blocked(scene(), px, ny)) py = ny; else vy = 0;
    walk = intent.x || intent.y ? walk + dt : 0;
    posed = Math.hypot(vx,vy) > 1 ? 'walk' : 'idle';
    actor.set(posed);
    actor.step(dt);
    opts.state.px = px;
    opts.state.py = py;
    for (const pickup of scene().pickups) {
      if (opts.state.collected.includes(pickup.id)) continue;
      if (Math.hypot(px - pickup.x, py - pickup.y) > 24) continue;
      const itemId = pickup.item || pickup.id;
      const result = collectPickup(opts.state, pickup.id, itemId, opts.content.balance);
      if (!result) continue;
      if (result === 'lucky' || result === 'full-luck') flash = performance.now() + (opts.state.settings.reduced ? 400 : 1600);
      opts.onPickup(result, itemId);
    }
    const grate = scene().exits.find((door) => door.action === 'crouch'
      && px > door.x - 8 && px < door.x + door.w + 8
      && py > door.y - 8 && py < door.y + door.h + 8);
    const crouchPressed=opts.input.take('crouch');
    if(grate){
      const key=opts.state.room+':'+grate.x+':'+grate.y;
      if(!hintedOpenings.has(key)){hintedOpenings.add(key);opts.onStatus('A low opening. Try C or Down to crouch.');}
      if(intent.y>0 || crouchPressed){
        actor.set('crouch');
        if(!grateHeld){grateHeld=true;opts.onExit(grate);return;}
      }else grateHeld=false;
    }else grateHeld=false;
    if (opts.input.take('interact')) {
      const doorway = scene().exits.find((door) => door.action !== 'crouch'
        && px > door.x - 16 && px < door.x + door.w + 16
        && py > door.y - 16 && py < door.y + door.h + 16);
      const exit = nearest(scene().exits.filter((door) => door.action !== 'crouch')
        .map((door) => ({ ...door, x: door.x + door.w / 2, y: door.y + door.h / 2 })), 48);
      const lowExit = nearest(scene().exits.filter((door) => door.action === 'crouch')
        .map((door) => ({ ...door, x: door.x + door.w / 2, y: door.y + door.h / 2 })), 40);
      const npc = nearest(scene().npcs.filter((person) => !opts.state.flags[`${person.id}Left`]), 36);
      const pickup = nearest(scene().pickups.filter((item) => !opts.state.collected.includes(item.id)), 36);
      // Doorways take priority over nearby NPCs and street interactions.
      if (doorway || exit) opts.onExit(doorway || exit);
      else if (lowExit) opts.onStatus('Try crouching near the low opening (C or Down).');
      else {
        const urban = street.interact(px, py, opts.state.room);
        if (urban) opts.onUrban(urban);
        else if (npc) opts.onTalk(npc);
        else if (pickup) {
        const itemId = pickup.item || pickup.id;
        const result = collectPickup(opts.state, pickup.id, itemId, opts.content.balance);
        if (result) opts.onPickup(result, itemId);
        } else opts.onStatus('Walk closer to a person, a door, or an object.');
      }
    }
    if (opts.input.take('tool')) opts.onTool();
    opts.input.take('jump');
  }

  function visibleNpcs() {
    return scene().npcs.filter((npc) => {
      if (!opts.state.flags[`${npc.id}Left`]) return true;
      return depart && depart.id === npc.id && performance.now() - depart.at < 2600;
    });
  }

  function nearest(list, range) {
    let best = null;
    let dist = range;
    for (const item of list) {
      const gap = Math.hypot(px - item.x, py - item.y);
      if (gap < dist) {
        dist = gap;
        best = item;
      }
    }
    return best;
  }

  publishClimate();

  function drawTiles() {
    const rows = scene().rows;
    const room = opts.state.room;
    const climate = room === 'novi'
      ? { time: 'night', next: 'night', blend: 0, weather: 'rain', reduced: sampleClimate(performance.now(), room, 'belgrade').reduced, seed: 1, place: room, world: 'belgrade' }
      : sampleClimate(performance.now(), room, 'belgrade');
    if (room === 'novi') blitPlate(g, 'belgrade:novi:night-rain', (pg) => paintNoviPlate(pg));
    else blitPlate(g, `belgrade:${room}:${climate.time}:${rows.length}`, (pg) => paintBelgradePlate(pg, room, rows, climate.time));
    canvas.dataset.climate = climate.time + ':' + climate.weather;
    canvas.dataset.pilot = room === 'novi' ? 'novi-beograd' : '';
    if (opts.audio && room !== 'novi') syncWeatherBed(opts.audio, climate, !opts.allowSound || opts.allowSound());
  }

  function marker(x, y, kind) {
    g.font = 'bold 16px monospace';
    if (kind === 'main') {
      g.fillStyle = '#FF69B4';
      g.fillText('!', x - 4, y - 46);
    } else if (kind === 'side') {
      g.font = 'bold 11px monospace';
      g.fillStyle = '#42A5FF';
      g.fillText('!', x - 3, y - 46);
      g.fillRect(x - 5, y - 42, 10, 2);
    } else if (kind === 'talk') {
      g.fillStyle = '#F2F2EE';
      g.fillRect(x - 7, y - 52, 14, 8);
      g.strokeStyle = '#454B47';
      g.strokeRect(x - 7, y - 52, 14, 8);
    }
  }

  function draw() {
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 480, 256);
    drawTiles();
    street.draw(g, performance.now());
    for (const door of scene().exits) {
      if(door.action==='crouch'){
        g.fillStyle='#454B47';g.fillRect(door.x,door.y+6,door.w,Math.max(4,door.h-6));
        g.fillStyle='#777D77';for(let x=2;x<door.w-1;x+=4)g.fillRect(door.x+x,door.y+7,1,Math.max(2,door.h-8));
      }else drawProp(g, 'door', door.x, door.y, 16, 16);
      if (Math.hypot(px-door.x-door.w/2,py-door.y-door.h/2)<40) contour(g, door.x - 2, door.y - 2, 20, 20);
      if (door.to === 'studio-side') {
        g.strokeStyle = '#42A5FF';
        g.strokeRect(door.x - 4, door.y - 4, 24, 24);
      }
      g.fillStyle = '#454B47';
      g.font = '10px monospace';
      if (door.action !== 'crouch') g.fillText(door.label, door.x, door.y - 2);
    }
    [[40, 90], [430, 100]].forEach(([x, y]) => drawProp(g, 'lamp', x, y));
    for (const pickup of scene().pickups) {
      if (opts.state.collected.includes(pickup.id)) continue;
      const itemId = pickup.item || pickup.id;
      const drawn = drawItem(g, itemId, pickup.x, pickup.y);
      if (Math.hypot(px-pickup.x,py-pickup.y)<40) contour(g, pickup.x - 10, pickup.y - 18, 20, 20);
      if (!drawn) {
        g.fillStyle = '#C6BA9E';
        g.fillRect(pickup.x - 4, pickup.y - 4, 8, 8);
      }
    }
    for (const npc of visibleNpcs()) {
      let nx = npc.x;
      if (depart && depart.id === npc.id) nx += ((performance.now() - depart.at) / 1000) * 36;
      g.fillStyle = 'rgba(16,36,22,0.18)';
      g.beginPath(); g.ellipse(nx,npc.y-2,8,3,0,0,Math.PI*2); g.fill();
      const leaving = depart && depart.id === npc.id;
      const close = Math.hypot(px-nx,py-npc.y)<64;
      if (!npcActors.has(npc.id)) npcActors.set(npc.id,createActor('npc:'+npc.id));
      const person = npcActors.get(npc.id);
      person.set(leaving?'walk':close?'talk':'idle');
      person.face(leaving?1:0,1);
      person.draw(g,nx-12,npc.y-33,1.5);
      g.fillStyle = '#454B47';
      g.font = '10px monospace';
      g.fillText(npc.name, nx - npc.name.length * 2.6, npc.y - 50);
      if (Math.hypot(px - nx, py - npc.y) < 64) speechBubble(g, nx - 8, npc.y - 70, '…');
      marker(nx, npc.y, npc.marker);
      if (depart && depart.id === npc.id) {
        g.fillStyle = '#454B47';
        g.fillText('o-o', nx - 8, npc.y + 22);
      }
    }
    g.save();
    g.fillStyle = 'rgba(16,36,22,0.22)';
    g.beginPath(); g.ellipse(px,py-2,8,3,0,0,Math.PI*2); g.fill();
    g.translate(Math.round(px),Math.round(py-33));
    g.scale(facing,1);
    actor.draw(g,-12,0,1.5);
    g.restore();
    const climate = sampleClimate(performance.now(), opts.state.room, 'belgrade');
    if (opts.state.room === 'novi') {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      paintNoviFront(g, performance.now(), reduced);
    }
    else {
      paintWeather(g, climate, performance.now());
      paintFront(g, climate, performance.now());
    }
    const cueNpc = nearest(visibleNpcs(), 64);
    const cueDoor = nearest(scene().exits.map((door) => ({ ...door, x: door.x + door.w / 2, y: door.y + door.h / 2 })), 40);
    const inDoor = scene().exits.some((door) => door.action !== 'crouch' && px > door.x - 12 && px < door.x + door.w + 12 && py > door.y - 12 && py < door.y + door.h + 12);
    const cueItem = nearest(scene().pickups.filter((item) => !opts.state.collected.includes(item.id)), 40);
    const urbanHint = inDoor ? '' : street.hint(px, py);
    const cue = urbanHint || (inDoor || cueDoor ? (cueDoor && cueDoor.action === 'crouch' && !inDoor ? 'C or Down: crouch' : 'Space or Enter: open') : cueNpc ? 'Space or Enter: talk' : cueItem ? 'Space or Enter: take' : '');
    canvas.dataset.x = String(Math.round(px));
    canvas.dataset.cue = cue;
    if (cue && opts.active()) {
      g.fillStyle = '#080E09';
      g.fillRect(8, 6, cue.length * 7 + 10, 16);
      g.fillStyle = '#39FF14';
      g.font = '11px monospace';
      g.fillText(cue, 12, 18);
    }
    if (!opts.state.settings.reduced) {
      g.fillStyle = 'rgba(69,75,71,0.18)';
      for (const [x, y] of GRAIN) g.fillRect(x, y, 1, 1);
    }
    if (performance.now() < flash) {
      g.fillStyle = '#C6BA9E';
      g.font = 'bold 16px monospace';
      g.fillText('Živeli!', 188, 120);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (opts.visible()) {
      if (opts.active()) {
        street.step(dt, opts.state.room);
        step(dt);
        for (const person of npcActors.values()) person.step(dt);
      } else {
        street.step(0, opts.state.room);
        vx = vy = 0;
      }
      draw();
      canvas.dataset.x = String(Math.round(px));
      canvas.dataset.y = String(Math.round(py));
      canvas.dataset.room = opts.state.room;
    }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  return {
    stop() { cancelAnimationFrame(raf); },
    place,
    depart(id) { depart = { id, at: performance.now() }; }
  };
}
