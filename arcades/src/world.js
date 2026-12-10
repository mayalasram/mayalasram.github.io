import { collectPickup } from './save.js';
import { createActor } from '../../shared/characters/sprites.js';
import { drawCast, drawItem, drawProp } from './sprites.js';
import { contour, speechBubble } from '../../assets/speech.js';
import { createBelgradeStreet } from './street-life.js';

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
      const urban = street.interact(px, py, opts.state.room);
      if (urban) {
        opts.onUrban(urban);
        return;
      }
      const npc = nearest(scene().npcs.filter((person) => !opts.state.flags[`${person.id}Left`]), 36);
      const exit = nearest(scene().exits.map((door) => ({ ...door, x: door.x + door.w / 2, y: door.y + door.h / 2 })), 34);
      const pickup = nearest(scene().pickups.filter((item) => !opts.state.collected.includes(item.id)), 36);
      if (npc) opts.onTalk(npc);
      else if (exit && exit.action === 'crouch') opts.onStatus('Try crouching near the low opening (C or Down).');
      else if (exit) opts.onExit(exit);
      else if (pickup) {
        const itemId = pickup.item || pickup.id;
        const result = collectPickup(opts.state, pickup.id, itemId, opts.content.balance);
        if (result) opts.onPickup(result, itemId);
      } else opts.onStatus('Walk closer to a person, a door, or an object.');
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

  function drawTiles() {
    const rows = scene().rows;
    for (let row = 0; row < rows.length; row += 1) {
      for (let col = 0; col < rows[row].length; col += 1) {
        const cell = rows[row][col];
        const x = col * 16;
        const y = row * 16;
        const room = opts.state.room;
        if (cell === '#') {
          if (row < 3) {
            const club = room === 'dimm' || room === 'drugstore';
            g.fillStyle = club ? '#535B59' : '#B7B9B3';
            g.fillRect(x, y, 16, 16);
            g.fillStyle = club ? '#717976' : '#D5D6CF';
            g.fillRect(x, y, 16, 2);
            g.fillStyle = '#454B47';
            g.fillRect(x + 3, y + 4, 10, 10);
            g.fillStyle = club ? '#FF69B4' : '#7796A7';
            g.fillRect(x + 4, y + 5, 8, 8);
            g.fillStyle = '#D0D2CC';
            g.fillRect(x + 7, y + 5, 1, 8);
            g.fillRect(x + 4, y + 8, 8, 1);
            g.fillStyle = '#777D77';
            g.fillRect(x + 2, y + 14, 12, 2);
          } else if (!drawProp(g, 'wall', x, y)) {
            g.fillStyle = room === 'zemun' ? '#C9B59A' : '#B7B9B3';
            g.fillRect(x, y, 16, 16);
            g.fillStyle = 'rgba(255,255,255,0.16)';
            g.fillRect(x, y, 16, 2);
          }
        } else if (cell === '~') {
          if (!drawProp(g, 'water', x, y)) {
            g.fillStyle = '#6E93A8';
            g.fillRect(x, y, 16, 16);
          }
          g.fillStyle = 'rgba(255,255,255,0.35)';
          g.fillRect(x, y + ((col + row) % 2) * 4, 8, 2);
        } else {
          const floor = room === 'dimm' || room === 'drugstore' ? '#3A4440' : room === 'zemun' ? '#C6B89A' : '#C5C8C0';
          g.fillStyle = floor;
          g.fillRect(x, y, 16, 16);
          g.fillStyle = room === 'dimm' || room === 'drugstore' ? 'rgba(57,255,20,0.08)' : 'rgba(69,75,71,0.12)';
          if ((row + col) % 3 === 0) g.fillRect(x + 2, y + 5, 4, 1);
          if (row % 2 === 0) g.fillRect(x, y + 15, 16, 1);
          if ((col + row * 7) % 11 === 0) {
            g.fillStyle = '#A5AAA0';
            g.fillRect(x + 4, y + 9, 3, 1);
            g.fillRect(x + 7, y + 10, 2, 1);
          }
          if (row === 3 && rows[row - 1]?.[col] === '#') {
            g.fillStyle = 'rgba(16,36,22,0.16)';
            g.fillRect(x, y, 16, 5);
          }
          if (room === 'trg' && row === 8) {
            g.fillStyle = '#777D77';
            g.fillRect(x, y + 6, 16, 2);
          }
        }
      }
    }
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
    const cueNpc = nearest(visibleNpcs(), 64);
    const cueDoor = nearest(scene().exits.map((door) => ({ ...door, x: door.x + door.w / 2, y: door.y + door.h / 2 })), 40);
    const cueItem = nearest(scene().pickups.filter((item) => !opts.state.collected.includes(item.id)), 40);
    const urbanHint = street.hint(px, py);
    const cue = urbanHint || (cueNpc ? 'Space: talk' : cueDoor ? (cueDoor.action === 'crouch' ? 'C / Down: crouch' : 'Space: open') : cueItem ? 'Space: take' : '');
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
