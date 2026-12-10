import { districts } from './data.js';
import { createActor } from '../../shared/characters/sprites.js';

/** Lightweight walkable Tunis coastal overview. Canvas 2D, no external assets. */
export function mountOverworld(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'TUNIS / FREE ROAM';
  scene.append(title);
  const help = document.createElement('p');
  help.textContent = 'Explore the streets. Walk to a blue marker and press SPACE to enter that district. Arrows, WASD, or ZQSD move you. Hold a direction button, then release it.';
  scene.append(help);
  const canvas = document.createElement('canvas');
  canvas.width = 480; canvas.height = 256; canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Walkable top-down Tunis city map. Use arrows, WASD, or ZQSD to explore. Space enters a district. The direction buttons can be held.');
  scene.append(canvas);
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  const status = document.createElement('p'); status.setAttribute('aria-live','polite'); const back = document.createElement('button'); back.type='button'; back.textContent='Back to district map'; back.addEventListener('click', hooks.showMap); scene.append(back);
  const pad = document.createElement('div'); pad.className='controls'; pad.setAttribute('aria-label','Movement controls');
  const dock = document.createElement('div'); dock.className='play-dock'; dock.append(status, pad); scene.append(dock);
  const held = new Set();
  const dirs = [['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]];
  for (const [label,x,y] of dirs) {
    const b=document.createElement('button'); b.type='button'; b.textContent=label;
    const down=e=>{e.preventDefault();held.add(label);}; const up=()=>held.delete(label);
    b.addEventListener('pointerdown',down); b.addEventListener('pointerup',up); b.addEventListener('pointerleave',up); b.addEventListener('pointercancel',up);
    pad.append(b);
  }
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
  const avatar=createActor(state.character||'Zoufri'); avatar.set('walk');
  let raf=0,last=0,disposed=false,near=null;
  function blocked(x,y){return blocks.some(b=>x+5>b.x&&x-5<b.x+b.w&&y+5>b.y&&y-5<b.y+b.h);}
  function enter(){if(!near)return;state.focus=near.id;state.worldPosition={x:player.x,y:player.y};hooks.save();hooks.enter(districts.find(d=>d.id===near.id));}
  function draw(){
    g.fillStyle='#D0D2CC';g.fillRect(0,0,480,256);
    g.fillStyle='#477E9B';g.fillRect(0,232,480,24);
    g.fillStyle='#8EC0D0';for(let x=0;x<480;x+=18)g.fillRect(x,237,8,1);
    for(const [x,y,w,h] of roads){g.fillStyle='#777D77';g.fillRect(x,y,w,h);g.fillStyle='#D0D2CC';if(w>h){for(let xx=x+8;xx<x+w;xx+=28)g.fillRect(xx,y+h/2,13,2);}else{for(let yy=y+8;yy<y+h;yy+=28)g.fillRect(x+w/2,yy,2,13);}}
    blocks.forEach((b,i)=>{g.fillStyle='#918F83';g.fillRect(b.x+3,b.y+4,b.w,b.h);g.fillStyle=i%2?'#B9B5A7':'#E5DFCF';g.fillRect(b.x,b.y,b.w,b.h);g.strokeStyle='#454B47';g.lineWidth=2;g.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);g.fillStyle='#477E9B';for(let xx=b.x+8;xx<b.x+b.w-5;xx+=16)for(let yy=b.y+8;yy<b.y+b.h-5;yy+=15)g.fillRect(xx,yy,7,7);});
    g.fillStyle='#2F6B3A';for(const [x,y] of [[104,76],[242,78],[322,204],[64,158],[430,74]]){g.fillRect(x,y,4,10);g.fillRect(x-5,y-5,14,7);}
    near=null;
    for(const p of places){const d=Math.hypot(player.x-p.x,player.y-p.y);if(d<26&&(!near||d<near.distance))near={...p,distance:d};g.fillStyle='#42A5FF';g.beginPath();g.arc(p.x,p.y,5,0,Math.PI*2);g.fill();g.fillStyle='#102416';g.font='9px monospace';g.fillText(p.label,p.x+8,p.y+3);}
    avatar.set(Math.hypot(vx,vy)>2?'run':'idle');avatar.draw(g,player.x-7,player.y-12,1);
    g.fillStyle='#102416';g.font='10px monospace';g.fillText('YOU',player.x-10,player.y-15);
    status.textContent=near?'SPACE or Enter: enter '+near.label:'Hold a direction. Arrows, WASD, or ZQSD. Release to stop.';
    canvas.dataset.x=String(Math.round(player.x));
    canvas.dataset.y=String(Math.round(player.y));
  }
  let vx=0,vy=0;
  function keydown(e){
    if(document.body.dataset.paused==='yes'||document.querySelector('dialog[open]'))return;
    const k=e.key.toLowerCase();
    const dir=k==='arrowup'||k==='w'||k==='z'?'↑':k==='arrowdown'||k==='s'?'↓':k==='arrowleft'||k==='a'||k==='q'?'←':k==='arrowright'||k==='d'?'→':'';
    if(dir){e.preventDefault();held.add(dir);return;}
    if(e.code==='Space'||e.key==='Enter'){e.preventDefault();enter();}
  }
  function keyup(e){const k=e.key.toLowerCase();if(['arrowup','w','z'].includes(k))held.delete('↑');if(['arrowdown','s'].includes(k))held.delete('↓');if(['arrowleft','a','q'].includes(k))held.delete('←');if(['arrowright','d'].includes(k))held.delete('→');}
  function frame(now){if(disposed)return;const dt=Math.min(.04,last?(now-last)/1000:0);last=now;let dx=0,dy=0;if(held.has('←'))dx--;if(held.has('→'))dx++;if(held.has('↑'))dy--;if(held.has('↓'))dy++;const n=Math.hypot(dx,dy)||1;const nx=Math.max(8,Math.min(470,player.x+dx/n*92*dt)),ny=Math.max(8,Math.min(226,player.y+dy/n*92*dt));if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;draw();raf=requestAnimationFrame(frame);}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',()=>held.clear());canvas.focus();draw();raf=requestAnimationFrame(frame);
  return ()=>{disposed=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);held.clear();};
}
