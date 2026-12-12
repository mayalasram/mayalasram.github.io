import {gfLabel} from '../../shared/locale/lang.mjs';
import { direction, isConfirm } from '../../assets/controls.js';
import { districts } from './data.js';
import { createActor } from '../../shared/characters/sprites.js?v=field1';

/** Lightweight walkable Tunis coastal overview. Canvas 2D, no external assets. */
export function mountOverworld(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'TUNIS / FREE ROAM';
  scene.append(title);
  const help = document.createElement('p');
  help.textContent = 'Walk to a blue marker to enter its district.';
  scene.append(help);
  const canvas = document.createElement('canvas');
  canvas.width = 480; canvas.height = 256; canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Walkable top-down Tunis city map. Use arrows or WASD to explore, Space to enter a district.');
  scene.append(canvas);
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = 'Back to district map';
  back.addEventListener('click', hooks.showMap);
  const pad = document.createElement('div');
  pad.className = 'controls';
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Movement controls');
  scene.append(pad, status, back);
  const held = new Map();
  for (const [label, name, dx, dy] of [
    ['↑', 'Up', 0, -1], ['←', 'Left', -1, 0],
    ['↓', 'Down', 0, 1], ['→', 'Right', 1, 0]
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', name);
    button.style.touchAction = 'none';
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, [dx, dy]);
    });
    const release = (event) => held.delete(event.pointerId);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, release);
    }
    button.addEventListener('click', (event) => {
      if (event.detail === 0 && !inputBlocked()) {
        move(dx, dy, 0.1);
        draw();
      }
    });
    pad.append(button);
  }
  const entry = document.createElement('button');
  entry.type = 'button';
  entry.disabled = true;
  entry.textContent = 'Enter district';
  entry.addEventListener('click', enter);
  pad.append(entry);
  const places = [
    {id:'T01',x:410,y:34,label:'Gammarth'},
    {id:'LMS',x:350,y:78,label:'La Marsa'},
    {id:'SBS',x:292,y:104,label:'Sidi Bou Said'},
    {id:'CAR',x:230,y:130,label:'Carthage'},
    {id:'KRM',x:154,y:172,label:'Le Kram'},
    {id:'GLT',x:82,y:207,label:'Petite Sicile'},
    {id:'T08',x:390,y:192,label:'Relais'}
  ];
  const blocks = [
    {x:18,y:18,w:82,h:48},{x:124,y:22,w:70,h:42},{x:230,y:18,w:78,h:50},{x:344,y:12,w:94,h:40},
    {x:34,y:92,w:76,h:48},{x:148,y:82,w:72,h:42},{x:254,y:148,w:74,h:50},{x:356,y:102,w:92,h:48},
    {x:18,y:176,w:52,h:48},{x:120,y:210,w:88,h:30}
  ];
  const roads = [[0,72,480,18],[0,146,480,18],[112,0,18,256],[220,0,18,256],[332,0,18,256]];
  const player = state.worldPosition && Number.isFinite(state.worldPosition.x) ? {x:state.worldPosition.x,y:state.worldPosition.y} : {x:42,y:80};
  const avatar=createActor(state.character||'Zoufri', true); avatar.set('walk');
  let raf=0,last=0,disposed=false,near=null;
  function blocked(x,y){return blocks.some(b=>x+5>b.x&&x-5<b.x+b.w&&y+5>b.y&&y-5<b.y+b.h);}
  function enter(){if (!near || inputBlocked()) return;state.focus=near.id;state.worldPosition={x:player.x,y:player.y};hooks.save();hooks.enter(districts.find(d=>d.id===near.id));}
  function draw(){
    g.fillStyle='#D0D2CC';g.fillRect(0,0,480,256);
    g.fillStyle='#477E9B';g.fillRect(0,232,480,24);
    g.fillStyle='#8EC0D0';for(let x=0;x<480;x+=18)g.fillRect(x,237,8,1);
    for(const [x,y,w,h] of roads){g.fillStyle='#777D77';g.fillRect(x,y,w,h);g.fillStyle='#D0D2CC';if(w>h){for(let xx=x+8;xx<x+w;xx+=28)g.fillRect(xx,y+h/2,13,2);}else{for(let yy=y+8;yy<y+h;yy+=28)g.fillRect(x+w/2,yy,2,13);}}
    blocks.forEach((b,i)=>{g.fillStyle='#918F83';g.fillRect(b.x+3,b.y+4,b.w,b.h);g.fillStyle=i%2?'#B9B5A7':'#E5DFCF';g.fillRect(b.x,b.y,b.w,b.h);g.strokeStyle='#454B47';g.lineWidth=2;g.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);g.fillStyle='#477E9B';for(let xx=b.x+8;xx<b.x+b.w-5;xx+=16)for(let yy=b.y+8;yy<b.y+b.h-5;yy+=15)g.fillRect(xx,yy,7,7);});
    g.fillStyle='#2F6B3A';for(const [x,y] of [[104,76],[242,78],[322,204],[64,158],[430,74]]){g.fillRect(x,y,4,10);g.fillRect(x-5,y-5,14,7);}
    near=null;
    for(const p of places){const d=Math.hypot(player.x-p.x,player.y-p.y);if(d<26&&(!near||d<near.distance))near={...p,distance:d};g.fillStyle='#42A5FF';g.beginPath();g.arc(p.x,p.y,5,0,Math.PI*2);g.fill();g.fillStyle='#102416';g.font='9px monospace';gfLabel(g, p.label,p.x+8,p.y+3);}
    avatar.set(held.size ? 'run' : 'idle');avatar.draw(g,player.x-7,player.y-12,1);
    g.fillStyle='#102416';g.font='10px monospace';gfLabel(g, 'YOU',player.x-10,player.y-15);
    const message = 'Move: arrows, WASD, ZQSD or touch pad. ' +
      (near ? 'Enter ' + near.label + ': Space, Enter or tap Enter district.' : 'Approach a blue district marker.');
    if (status.textContent !== message) status.textContent = message;
    entry.disabled = !near;
  }
  function inputBlocked() {
    return document.hidden || document.body.dataset.paused === 'yes' || Boolean(document.querySelector('dialog[open]'));
  }
  function move(dx, dy, dt) {
    const scale = 92 * dt / (Math.hypot(dx, dy) || 1);
    const x = Math.max(8, Math.min(470, player.x + dx * scale));
    const y = Math.max(8, Math.min(226, player.y + dy * scale));
    if (!blocked(x, player.y)) player.x = x;
    if (!blocked(player.x, y)) player.y = y;
  }
  function keydown(event) {
    if (inputBlocked() || event.target !== canvas) return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      held.set(event.code, step);
    } else if (!event.repeat && isConfirm(event.key)) {
      event.preventDefault();
      enter();
    }
  }
  function keyup(event) { held.delete(event.code); }
  function clearInput() { held.clear(); }
  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.04, last ? (now - last) / 1000 : 0);
    last = now;
    if (inputBlocked()) clearInput();
    let dx = 0, dy = 0;
    for (const step of held.values()) {
      dx += step[0];
      dy += step[1];
    }
    move(Math.sign(dx), Math.sign(dy), dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', clearInput);
  canvas.addEventListener('blur', clearInput);
  canvas.focus();
  draw();
  raf = requestAnimationFrame(frame);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', keydown);
    window.removeEventListener('keyup', keyup);
    window.removeEventListener('blur', clearInput);
    canvas.removeEventListener('blur', clearInput);
    clearInput();
  };
}
