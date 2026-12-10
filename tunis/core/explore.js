import { color, heart, neon } from './visual.js';
import { contour, speechBubble } from '../../assets/speech.js';
import { direction, isConfirm, isMap, isTool, typingTarget } from '../../assets/controls.js';
import { clips } from './data.js';

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function solids(district) {
  return district.kiosk ? district.blocks.concat([district.kiosk]) : district.blocks.slice();
}

export function mountDistrict(scene, district, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = district.name;
  scene.append(title);

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  canvas.tabIndex = 0;
  canvas.draggable = false;
  canvas.setAttribute('aria-label', district.name + '. Arrows or W A S D to walk. Enter to talk, take, or use a door.');
  scene.append(canvas);
  const gfx = canvas.getContext('2d');

  const status = document.createElement('p');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Move toward ' + district.ally + ', then the arcade door.';
  scene.append(status);

  const player = { x: district.spawn.x, y: district.spawn.y };
  let facing = 1;
  let steps = 0;
  const music = district.id === 'T01' ? { x: 168, y: 128 } : null;
  let talked = state.items.includes(district.item);
  const controls = document.createElement('div');
  controls.className = 'controls';
  scene.append(controls);

  function say(text) {
    status.textContent = text;
  }

  function canStand(x, y) {
    if (x < 0 || y < 96 || x > 308 || y > 164) return false;
    const body = { x, y, w: 12, h: 16 };
    return !solids(district).some((block) => overlaps(body, block));
  }

  function draw() {
    const dark = color('--dark');
    const pink = color('--pink');
    gfx.fillStyle = color('--concrete');
    gfx.fillRect(0, 0, 320, 180);
    gfx.fillStyle = '#9aa79c';
    gfx.fillRect(0, 0, 320, 34);
    gfx.fillStyle = '#D0D2CC';
    gfx.globalAlpha = 0.45;
    gfx.fillRect(0, 32, 320, 3);
    gfx.globalAlpha = 1;
    for (const block of district.blocks) {
      gfx.fillStyle = '#a3aaa0';
      gfx.fillRect(block.x, block.y, block.w, block.h);
      gfx.strokeStyle = dark;
      gfx.strokeRect(block.x + 1, block.y + 1, block.w - 2, block.h - 2);
      gfx.fillStyle = '#F4F1EA';
      gfx.fillRect(block.x + 8, block.y + 10, 8, 8);
      if (block.sign) {
        gfx.fillStyle = color('--neon-pink');
        gfx.fillRect(block.x + 8, block.y + block.h - 16, Math.min(52, block.w - 16), 10);
        gfx.fillStyle = dark;
        gfx.font = '8px monospace';
        gfx.fillText(block.sign, block.x + 10, block.y + block.h - 8);
      }
    }
    if (district.kiosk) {
      gfx.fillStyle = '#8d978c';
      gfx.fillRect(district.kiosk.x, district.kiosk.y, district.kiosk.w, district.kiosk.h);
      gfx.strokeStyle = dark;
      gfx.strokeRect(district.kiosk.x, district.kiosk.y, district.kiosk.w, district.kiosk.h);
    }
    gfx.fillStyle = '#697b70';
    gfx.fillRect(district.npc.x, district.npc.y, 12, 16);
    gfx.fillStyle = dark;
    gfx.font = '10px monospace';
    gfx.fillText(district.ally, district.npc.x - 8, district.npc.y - 4);
    gfx.fillStyle = district.game ? pink : '#8d978c';
    gfx.fillRect(district.door.x, district.door.y, 18, 24);
    gfx.strokeStyle = dark;
    gfx.strokeRect(district.door.x, district.door.y, 18, 24);
    if (district.game) neon(gfx, district.door.x - 2, district.door.y - 2, 22, 28);
    else contour(gfx, district.door.x - 2, district.door.y - 2, 22, 28);
    const bob = steps % 2;
    gfx.fillStyle = 'rgba(48,57,52,0.35)';
    gfx.fillRect(player.x + 1, player.y + 16, 12, 3);
    gfx.fillStyle = state.character === 'Zoufreya' ? '#C6BA9E' : '#8a5a3a';
    gfx.fillRect(player.x + 2, player.y + 6, 8, 8);
    gfx.fillStyle = '#F4F1EA';
    gfx.fillRect(player.x + 3, player.y, 7, 6);
    gfx.fillStyle = state.character === 'Zoufreya' ? pink : '#303934';
    gfx.fillRect(player.x + 3, player.y, 7, 3);
    gfx.fillStyle = dark;
    gfx.fillRect(player.x + (bob ? 2 : 6), player.y + 14, 3, 4);
    gfx.fillRect(player.x + (bob ? 7 : 3), player.y + 14, 3, 4);
    if (state.character === 'Zoufri') {
      gfx.fillStyle = dark;
      gfx.fillRect(player.x + (facing > 0 ? 8 : -2), player.y + 6, 6, 4);
    } else {
      gfx.fillStyle = dark;
      gfx.fillRect(player.x + 5, player.y - 4, 2, 5);
    }
    gfx.strokeStyle = dark;
    gfx.strokeRect(player.x + 2, player.y, 9, 14);
    if (talked) heart(gfx, district.npc.x + 14, district.npc.y - 2, 1);
    if (near(district.npc, 52)) speechBubble(gfx, district.npc.x - 8, district.npc.y - 28, '…');
    if (music) {
      gfx.fillStyle = color('--electric');
      gfx.font = '14px monospace';
      gfx.fillText('♪', music.x, music.y);
      gfx.strokeStyle = color('--electric') || '#39FF14';
      gfx.strokeRect(music.x - 4, music.y - 12, 16, 16);
      if (near(music, 42)) {
        gfx.fillStyle = dark;
        gfx.font = '10px monospace';
        gfx.fillText('Interact', music.x - 8, music.y - 16);
      }
    }
    gfx.fillStyle = dark;
    gfx.fillText('ARCADE', district.door.x - 16, district.door.y - 4);
    canvas.dataset.x = String(player.x);
    canvas.dataset.y = String(player.y);
  }

  function hint() {
    if (music && near(music, 42)) say('Space: open the radio.');
    else if (near(district.npc, 36)) say('Space: talk to ' + district.ally + '.');
    else if (near(district.door, 40)) say(district.game ? 'Space: open the arcade.' : 'Space: the cabinet is shut.');
  }

  function move(dx, dy) {
    if (dx) facing = dx > 0 ? 1 : -1;
    if (canStand(player.x + dx, player.y)) player.x += dx;
    if (canStand(player.x, player.y + dy)) player.y += dy;
    steps += 1;
    draw();
    hint();
  }

  function near(point, reach) {
    return Math.hypot(player.x - point.x, player.y - point.y) < reach;
  }

  function interact() {
    if (music && near(music, 42)) {
      say('A music note. The public page can open here. The street recording stays on the ambience bus.');
      if (hooks.openRadio) hooks.openRadio();
      return;
    }
    if (near(district.npc, 36)) {
      talked = true;
      const owned = state.items.includes(district.item);
      if (!owned) {
        state.items.push(district.item);
        hooks.save();
        hooks.audio.blip();
      }
      say(district.ally + ': ' + (owned ? district.revisit : district.line + ' You take the ' + district.itemName + '.'));
      draw();
      return;
    }
    if (near(district.door, 40)) {
      if (!district.game) {
        say('The cabinet is covered. Another day.');
        return;
      }
      if (talked || state.items.includes(district.item)) {
        hooks.launch(district);
        return;
      }
      say(district.ally + ' is waiting.');
      return;
    }
    say('Move closer to ' + district.ally + ' or the arcade door.');
  }

  function useTool() {
    const character = state.character;
    if (character === 'Zoufri') {
      hooks.audio.shutter();
      if (near(district.npc, 48)) say('Zoufri frames a person, not a monument. A small heart sits in the corner.');
      else if (near(district.door, 48)) say('Zoufri frames the door. Pink neon, concrete wall.');
      else say('Zoufri looks at the street. Laundry, dust, a quiet wall.');
    } else {
      hooks.audio.chirp();
      if (district.clip) say('Zoufreya finds the coast between two stations. The street recording stays under the dial.');
      else say('Zoufreya finds a dry road and a little static. This is not the coast.');
    }
    draw();
    heart(gfx, player.x - 8, player.y - 10, 1);
  }

  function control(label, onClick) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.addEventListener('click', onClick);
    controls.append(node);
  }

  control('←', () => move(-12, 0));
  control('↑', () => move(0, -12));
  control('↓', () => move(0, 12));
  control('→', () => move(12, 0));
  control('Interact', interact);
  const tool = state.character === 'Zoufreya' ? 'Radio' : 'Camera';
  control(tool, useTool);
  function onKey(event) {
    if (typingTarget(event)) return;
    const line = scene.querySelector('.lcd-dialogue button');
    if (line && isConfirm(event.key)) {
      if (event.repeat) return;
      event.preventDefault();
      line.click();
      return;
    }
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      move(step[0] * 12, step[1] * 12);
      return;
    }
    if (event.repeat) return;
    if (isConfirm(event.key)) {
      event.preventDefault();
      if (event.target && event.target.tagName === 'BUTTON' && event.target.blur) event.target.blur();
      interact();
      return;
    }
    if (isTool(event.key)) {
      event.preventDefault();
      useTool();
      return;
    }
    if (isMap(event.key) || event.key === 'Escape') {
      event.preventDefault();
      if (hooks.showMap) hooks.showMap();
    }
  }

  window.addEventListener('keydown', onKey, true);
  draw();
  hint();
  canvas.focus();

  if (district.clip && clips[district.clip] && (!hooks.allowSound || hooks.allowSound())) {
    hooks.audio.playClip(clips[district.clip].src).then((ok) => {
      if (!ok) say('The coastal recording did not load. The street is quiet.');
    });
  }

  return () => window.removeEventListener('keydown', onKey, true);
}
