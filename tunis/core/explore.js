import { keycap } from '../../shared/shell/keycap.js';
import { tunisCast } from '../../shared/audio/voices.js';
import { namePlate, playerMarker } from '../../shared/characters/visibility.js';
import { color, heart, neon } from './visual.js';
import { contour, speechBubble } from '../../assets/speech.js';
import { direction, isConfirm, isMap, isTool, typingTarget } from '../../assets/controls.js';
import { clips } from './data.js';
import { createActor } from '../../shared/characters/sprites.js?v=player1';
import { paintDistrict, paintDistrictFront } from './scenery.js';
import { sampleClimate } from '../../shared/render/climate.js';
import { syncWeatherBed } from '../../shared/render/weather-bed.js';
import { shownName } from '../../shared/characters/names.js';
import { createStreet } from './street-life.js';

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
  canvas.setAttribute('aria-label', district.name + '. Arrows, WASD, or ZQSD to walk. Space or Enter to talk, take, or use a door. The buttons below do the same.');
  scene.append(canvas);
  const gfx = canvas.getContext('2d');
  gfx.imageSmoothingEnabled = false;

  const status = document.createElement('p');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Move toward ' + district.ally + ', then the arcade door. Arrows, WASD, or ZQSD. Hold a direction button.';

  const player = { x: district.spawn.x, y: district.spawn.y };
  let facing = 1;
  let steps = 0;
  const held = new Map();
  let raf = 0, last = 0, disposed = false;
  let vx = 0, vy = 0;
  const npcActor = createActor('npc:' + district.ally);
  let posed = 'idle';
  const actor = createActor(state.character, true);
  const street = createStreet({
    district,
    state,
    scene,
    hooks: {
      say,
      save: () => hooks.save(),
      audio: hooks.audio,
      voice: hooks.voice,
      challengeMusic: hooks.challengeMusic,
      allowSound: hooks.allowSound,
      enablePerformanceSound: hooks.enablePerformanceSound
    }
  });
  const music = district.id === 'T01' ? { x: 168, y: 128 } : null;
  let talked = state.items.includes(district.item);
  let hiddenRoom=false, surface=null;
  const secret=district.id==='LMS'?{x:96,y:158}:null;
  const controls = document.createElement('div');
  controls.className = 'controls';
  const dock = document.createElement('div');
  dock.className = 'play-dock';
  dock.append(status, controls);
  scene.append(dock);

  function say(text) {
    if (status.textContent !== text) status.textContent = text;
  }

  function canStand(x, y) {
    if(hiddenRoom) return x>=12 && x<=296 && y>=45 && y<=156;
    if (x < 0 || y < 96 || x > 308 || y > 164) return false;
    const body = { x, y, w: 12, h: 16 };
    return !solids(district).some((block) => overlaps(body, block));
  }

  function draw() {
    if(hiddenRoom){
      gfx.fillStyle='#263D2B';gfx.fillRect(0,0,320,180);
      gfx.fillStyle='#777D77';gfx.fillRect(8,8,304,164);
      gfx.fillStyle='#454B47';gfx.fillRect(16,40,288,124);
      gfx.fillStyle='#A4AAA2';for(let y=48;y<164;y+=16)gfx.fillRect(16,y,288,1);
      gfx.fillStyle='#D0D2CC';gfx.font='10px monospace';gfx.fillText('LA MARSA / HIDDEN CELLAR',20,24);
      gfx.fillStyle='#315F83';gfx.fillRect(20,136,22,24);gfx.fillStyle='#D0D2CC';gfx.fillText('EXIT',18,132);
      if(!state.items.includes('sea-glass')){gfx.fillStyle='#75C7BC';gfx.fillRect(248,74,8,10);gfx.fillStyle='#E5DFCF';gfx.fillRect(250,74,2,3);}
      actor.set(posed);
      playerMarker(gfx, player.x + 6, player.y + 15, 9);
      actor.draw(gfx, player.x - 6, player.y - 12, 1.5);
      canvas.dataset.x=String(player.x);canvas.dataset.y=String(player.y);return;
    }
    const dark = color('--dark');
    const pink = color('--pink');
    const coastal = district.id !== 'T08';
    paintDistrict(gfx, district, performance.now());
    for (const block of district.blocks) {
      gfx.fillStyle = 'rgba(16,36,22,0.17)';
      gfx.fillRect(block.x+3,block.y+4,block.w,block.h);
      gfx.fillStyle = coastal ? '#E5DFCF' : '#B9B5A7';
      gfx.fillRect(block.x, block.y, block.w, block.h);
      gfx.strokeStyle = dark;
      gfx.strokeRect(block.x + 1, block.y + 1, block.w - 2, block.h - 2);
      gfx.fillStyle = '#F4F1EA';
      gfx.fillRect(block.x + 8, block.y + 10, 8, 8);
      gfx.fillStyle = coastal ? '#477E9B' : '#65766B';
      for(let x=block.x+8;x+8<block.x+block.w-4;x+=18) {
        gfx.fillRect(x,block.y+10,8,8);
        gfx.fillStyle = '#D0D2CC';
        gfx.fillRect(x+3,block.y+10,1,8);
        gfx.fillStyle = coastal ? '#477E9B' : '#65766B';
      }
      gfx.fillStyle = '#777D77';
      gfx.fillRect(block.x,block.y,block.w,2);
      gfx.fillStyle=coastal?'#F7F1E2':'#D3CFC2';gfx.fillRect(block.x+2,block.y+2,block.w-4,3);
      gfx.fillStyle=coastal?'#C6C1B2':'#918F83';gfx.fillRect(block.x+block.w-4,block.y+5,3,block.h-7);
      if(block.h>=36 && block.w>=26){
        const dx=block.x+Math.floor(block.w/2)-5,dy=block.y+block.h-15;
        gfx.fillStyle=coastal?'#315F83':'#555F57';gfx.fillRect(dx,dy,10,14);gfx.fillRect(dx+2,dy-2,6,2);
        gfx.fillStyle='#B8B19E';gfx.fillRect(dx+7,dy+7,1,2);
      }
      for(let i=0;i<block.w-6;i+=13){gfx.fillStyle='rgba(100,94,82,0.13)';gfx.fillRect(block.x+4+i,block.y+block.h-4,5,1);}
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
    gfx.fillStyle = 'rgba(16,36,22,0.18)';
    gfx.beginPath(); gfx.ellipse(district.npc.x+6,district.npc.y+15,7,2,0,0,Math.PI*2); gfx.fill();
    npcActor.draw(gfx, district.npc.x - 6, district.npc.y - 12, 1.5);
    namePlate(gfx, district.ally, district.npc.x + 6, district.npc.y - 26);
    gfx.fillStyle = district.game ? pink : '#8d978c';
    gfx.fillRect(district.door.x, district.door.y, 18, 24);
    gfx.fillStyle='#263D2B';gfx.fillRect(district.door.x+3,district.door.y+4,12,18);
    gfx.fillStyle='#D0D2CC';gfx.fillRect(district.door.x+12,district.door.y+13,2,2);
    gfx.fillStyle='#777D77';gfx.fillRect(district.door.x-2,district.door.y+24,22,2);
    gfx.strokeStyle = dark;
    gfx.strokeRect(district.door.x, district.door.y, 18, 24);
    if (district.game) neon(gfx, district.door.x - 2, district.door.y - 2, 22, 28);
    else contour(gfx, district.door.x - 2, district.door.y - 2, 22, 28);
    actor.set(posed);
    gfx.save();
    playerMarker(gfx, player.x + 6, player.y + 15, 9);
    gfx.translate(Math.round(player.x + 6), Math.round(player.y - 12));
    gfx.scale(facing, 1);
    actor.draw(gfx, -12, 0, 1.5);
    gfx.restore();
    if (talked) heart(gfx, district.npc.x + 14, district.npc.y - 2, 1);
    if (near(district.npc, 52)) speechBubble(gfx, district.npc.x - 8, district.npc.y - 42, '…');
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
    street.draw(gfx, performance.now());
    gfx.fillStyle = '#FF69B4';
    gfx.fillRect(0, 132, 12, 32);
    gfx.fillStyle = dark;
    gfx.fillText('MAP', 0, 128);
    gfx.fillText('ARCADE', district.door.x - 16, district.door.y - 4);
    if(secret){gfx.fillStyle='#454B47';gfx.fillRect(secret.x,secret.y,18,8);gfx.fillStyle='#A4AAA2';for(let x=2;x<18;x+=4)gfx.fillRect(secret.x+x,secret.y,1,8);}
    canvas.dataset.x = String(player.x);
    canvas.dataset.y = String(player.y);
  }

  function hint() {
    if (player.x < 28 && !hiddenRoom) { say('City map: Space, Enter, or the City map button.'); return; }
    if(hiddenRoom){if(near({x:248,y:74},28)&&!state.items.includes('sea-glass'))say('Space or Enter: examine the glass.');else if(near({x:20,y:136},30))say('Space or Enter: return to the street.');else say('Look around the cellar. The exit is on the left.');return;}
    const streetHint = street.hint(player);
    if (streetHint) { say(streetHint); return; }
    if(secret&&near(secret,26)){say('A low opening beneath the pavement. C: crouch.');return;}
    if (music && near(music, 42)) say('Space: open the radio.');
    else if (near(district.npc, 36)) say('Space: talk to ' + district.ally + '.');
    else if (near(district.door, 40)) say(district.game || district.platform ? 'Space or Enter: open the arcade. M returns to the map.' : 'The cabinet is shut. M returns to the map.');
    else say('Walk with the arrows, WASD, ZQSD, or hold a direction button. M returns to the map.');
  }

  function move(dx, dy) {
    if (Math.abs(dx)+Math.abs(dy)>0.01) { actor.face(dx,dy); facing = Math.abs(dx)>Math.abs(dy) && dx<0 ? -1 : 1; }
    if (canStand(player.x + dx, player.y)) player.x += dx;
    if (canStand(player.x, player.y + dy)) player.y += dy;
    steps += 1;
    posed = 'walk';
    hint();
  }

  function near(point, reach) {
    return Math.hypot(player.x - point.x, player.y - point.y) < reach;
  }

  function crouch(){
    if(document.body.dataset.paused==='yes'||document.querySelector('dialog[open]')||!secret||hiddenRoom||!near(secret,26)||scene.querySelector('.lcd-dialogue'))return;
    surface={...player};hiddenRoom=true;player.x=52;player.y=140;held.clear();vx=vy=0;say('A quiet cellar. Look around.');draw();
  }
  function interact() {
    if(document.body.dataset.paused==='yes'||document.querySelector('dialog[open]')||scene.querySelector('.lcd-dialogue')) return;
    if (player.x < 28 && !hiddenRoom) { hooks.showMap(); return; }
    if(hiddenRoom){
      if(near({x:20,y:136},30)){hiddenRoom=false;Object.assign(player,surface);held.clear();vx=vy=0;say('Back on the street.');draw();}
      else if(near({x:248,y:74},28)&&!state.items.includes('sea-glass')){state.items.push('sea-glass');hooks.save();say('A piece of sea glass.');draw();}
      else say('Explore the cellar or return through the exit.');
      return;
    }
    // An arcade doorway must remain usable even when street NPCs or props overlap it.
    if (near(district.door, 48)) {
      if (!district.game && !district.platform) {
        say('The cabinet is covered. Another day.');
        return;
      }
      if (talked || state.items.includes(district.item)) {
        if (district.platform && hooks.launchPlatform) hooks.launchPlatform(district);
        else hooks.launch(district);
        return;
      }
      say(district.ally + ' is waiting.');
      return;
    }
    if (street.interact(player)) return;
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
      const message = (owned ? district.revisit : district.line + ' You take the ' + district.itemName + '.') + street.onAlly();
      if (scene.querySelector('.lcd-dialogue')) return;
      held.clear(); vx = 0; vy = 0;
      const panel = document.createElement('div');
      panel.className = 'lcd-dialogue';
      panel.setAttribute('role','dialog'); panel.setAttribute('aria-label',district.ally);
      const name = document.createElement('p'); name.className = 'lcd-name'; name.textContent = district.ally;
      const portrait = document.createElement('canvas'); portrait.width = 64; portrait.height = 80;
      portrait.style.cssText = 'float:left;width:48px;height:60px;image-rendering:pixelated;margin:0 12px 8px 0;background:#263D2B';
      portrait.setAttribute('aria-hidden','true');
      npcActor.set('talk'); npcActor.draw(portrait.getContext('2d'),8,4,3);
      const body = document.createElement('p'); body.textContent = message;
      const next = document.createElement('button'); next.type = 'button'; next.textContent = 'Next';
      next.addEventListener('click',()=>{hooks.voice?.stop();panel.remove();held.clear();canvas.focus();});
      panel.append(name,portrait,body,next); scene.append(panel); next.focus();
      hooks.voice?.play(district.id === 'GLT' ? 'rambo' : tunisCast[district.ally], owned ? district.revisit : district.line);
      draw();
      return;
    }
    say('Move closer to ' + district.ally + ' or the arcade door.');
  }

  function useTool() {
    if(document.body.dataset.paused==='yes'||document.querySelector('dialog[open]')||scene.querySelector('.lcd-dialogue')) return;
    if(hiddenRoom){if(state.character==='Zoufri'){hooks.audio.shutter();say('The camera catches a glint in the cellar.');}else{hooks.audio.chirp();say('The radio picks up a faint echo beneath the street.');}return;}
    const character = state.character;
    if (character === 'Zoufri') {
      hooks.audio.shutter();
      const who = shownName(state);
      if (near(district.npc, 48)) say(who + ' frames a person, not a monument. A small heart sits in the corner.');
      else if (near(district.door, 48)) say(who + ' frames the door. Pink neon, concrete wall.');
      else say(who + ' looks at the street. Laundry, dust, a quiet wall.');
    } else {
      hooks.audio.chirp();
      const who = shownName(state);
      if (district.clip) say(who + ' finds the coast between two stations. The street recording stays under the dial.');
      else say(who + ' finds a dry road and a little static. This is not the coast.');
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
    return node;
  }

  function movementControl(label, vector) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.style.touchAction = 'none';
    node.setAttribute('aria-label', 'Move ' + label);
    node.addEventListener('pointerdown', event => {
      event.preventDefault();
      node.setPointerCapture(event.pointerId);
      held.set('pointer:' + event.pointerId, vector);
    });
    const releasePointer = event => held.delete('pointer:' + event.pointerId);
    for (const type of ['pointerup','pointercancel','lostpointercapture']) node.addEventListener(type, releasePointer);
    node.addEventListener('click', event => {
      if (event.detail === 0 && !disposed) { move(vector[0]*8, vector[1]*8); draw(); }
    });
    controls.append(node);
  }
  movementControl('←', [-1,0]);
  movementControl('↑', [0,-1]);
  movementControl('↓', [0,1]);
  movementControl('→', [1,0]);
  control('City map', () => hooks.showMap && hooks.showMap());
  keycap(control('Interact', interact), 'SPACE');
  if(secret)control('Crouch',crouch);
  const tool = state.character === 'Zoufreya' ? 'Radio' : 'Camera';
  control(tool, useTool);
  function onKey(event) {
    if (document.body.dataset.paused==='yes' || document.querySelector('dialog[open]') || typingTarget(event)) return;
    const line = scene.querySelector('.lcd-dialogue button');
    if (line && isConfirm(event.key)) {
      if (event.repeat) return;
      event.preventDefault();
      const focused = document.activeElement;
      const choice = focused && focused.tagName === 'BUTTON' && scene.contains(focused) ? focused : line;
      choice.click();
      return;
    }
    if(line) return;
    if(event.key.toLowerCase()==='c' && secret){event.preventDefault();if(!event.repeat)crouch();return;}
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      held.set(event.code || event.key, step);
      return;
    }
    if (event.repeat) return;
    if (isConfirm(event.key)) {
      if ((event.key === 'Enter' || event.key === ' ') && event.target?.closest?.('button, a, summary, select')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      interact();
      return;
    }
    if (isTool(event.key)) {
      event.preventDefault();
      useTool();
      return;
    }
    if (isMap(event.key)) {
      event.preventDefault();
      if (hooks.showMap) hooks.showMap();
    }
  }

  function release(event) { held.delete(event.code || event.key); }
  function clearHeld() { held.clear(); vx = vy = 0; }
  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.033, last ? (now-last)/1000 : 0); last = now;
    let x = 0, y = 0;
    for (const d of held.values()) { x += d[0]; y += d[1]; }
    const length = Math.hypot(x,y) || 1;
    street.step(dt);
    const blocked = document.hidden || document.body.dataset.paused==='yes' || !!document.querySelector('dialog[open]') || !!scene.querySelector('.lcd-dialogue') || typingTarget({target:document.activeElement});
    if (blocked) { clearHeld(); vx = 0; vy = 0; }
    const blend = 1-Math.exp(-18*dt);
    vx += ((blocked ? 0 : x/length*85)-vx)*blend;
    vy += ((blocked ? 0 : y/length*85)-vy)*blend;
    posed = 'idle';
    if (!blocked && Math.hypot(vx,vy)>0.5) move(vx*dt,vy*dt);
    actor.set(posed); actor.step(dt);
    npcActor.set(near(district.npc,36) ? 'talk' : 'idle');
    npcActor.step(dt); draw();
    paintDistrictFront(gfx, district, now);
    if (hooks.audio) syncWeatherBed(hooks.audio, sampleClimate(now, district.id, 'tunis'), !hooks.allowSound || hooks.allowSound());
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', release, true);
  window.addEventListener('blur', clearHeld);
  window.addEventListener('focus', clearHeld);
  document.addEventListener('visibilitychange', clearHeld);
  raf = requestAnimationFrame(frame);
  draw();
  hint();
  canvas.focus();

  if (district.clip && clips[district.clip] && (!hooks.allowSound || hooks.allowSound())) {
    hooks.audio.playClip(clips[district.clip].src).then((ok) => {
      if (!ok) say('The coastal recording did not load. The street is quiet.');
    });
  }

  return () => { disposed = true; street.dispose(); cancelAnimationFrame(raf); clearHeld(); window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', release, true); window.removeEventListener('blur', clearHeld); window.removeEventListener('focus', clearHeld); document.removeEventListener('visibilitychange', clearHeld); };
}
