import {glide} from './glide.js';
import {chart,points,labelAt} from '../walk/island-chart.js';
import {blockStops,paintBlock} from './block.js?v=crate1';
import {network,layouts,badge} from "../walk/network.js?v=crate1";
import {cities} from "../walk/routes.js?v=crate1";
import {createActor} from "../characters/sprites.js";

export function mapViewControls(view, changeView) {
  const group = document.createElement('div');
  group.className = 'map-walk-controls';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Map view');
  for (const [id, label] of [['overview', 'Top-down map'], ['side', 'Side view']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(id === view));
    button.addEventListener('click', () => {
      if (id !== view) changeView(id);
    });
    group.append(button);
  }
  return group;
}

// Full walking network with free two-axis movement. A stop may open a
// campaign scene or its street. Neither is entered until the player asks.
export function stopsFor(theme,places){
 return Array.from(cities[theme].places.values(),p=>{
  const mission=places.find(q=>q.id===p.game);
  const [x,y]=layouts[theme][p.id];
  return {...mission,id:mission?.id||p.id,street:p.id,label:p.name,x,y,walk:!mission};
 });
}
export function mountOverview(canvas,{theme,places,startId,actorId,onNear,local=false,island=false,won}){
 const data=cities[theme],stops=island?Object.entries(points).map(([street,[a,b]])=>({
  street,id:street,label:data.places.get(street).name,walk:true,x:a*2,y:b*2
 })):local?blockStops(data,startId):stopsFor(theme,places);
 const cleared=p=>won?won(p):stops.some(s=>s.street===p.id&&s.mark==='done');
 const clampY=y=>local?Math.max(180,Math.min(382,y)):Math.max(10,Math.min(551,y));
 const initial=stops.find(p=>p.id===startId||p.street===startId)||stops.find(p=>!p.walk)||stops[0];
 const actor=createActor(actorId,true),keys=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let {x,y}=initial,vx=0,vy=0,target,near,raf,last,enterButton;
 canvas.width=960;canvas.height=560;canvas.dataset.mapView=island?'island':local?'neighbourhood':'overview';
 canvas.style.cssText='width:100%;max-width:100%;height:auto;image-rendering:pixelated;cursor:crosshair;touch-action:pan-y';
 const g=canvas.getContext('2d'),layer=document.createElement('canvas');
 layer.width=960;layer.height=560;
 const bg=layer.getContext('2d');
 g.imageSmoothingEnabled=false;
 function closest(a,b){
  let best,range=local?58:island?39:29;
  for(const p of stops){
   const d=Math.hypot(a-p.x,b-p.y);
   if(d<range){best=p;range=d}
  }
  return best;
 }
 function base(p){
  const stop=data.places.get(p.street);
  if(island){
   bg.fillStyle='#15344c';bg.fillRect(0,0,960,560);
   bg.save();bg.scale(2,2);chart(bg,id=>cleared(data.places.get(id)),p.street);bg.restore();
   return;
  }
  if(local){
   paintBlock(bg,theme,stops,data);
   for(const s of stops)badge(bg,s.x-48,s.y-12,cleared(data.places.get(s.street)));
   return;
  }
  network(bg,theme,data,stop.lines[0],stop,cleared);
  for(const s of stops){
   if(s.mark){bg.fillStyle=s.mark==='done'?'#32c96a':'#42a5ff';bg.fillRect(s.x+5,s.y-11,7,7)}
   if(['lif','hafsia','ekcci'].includes(s.street)){bg.fillStyle='#ff85bc';bg.fillRect(s.x-3,s.y-3,6,6)}
  }
 }
 function draw(dt){
  const p=closest(x,y);
  if(p!==near||!last){
   near=p;if(p)base(p);
   if(enterButton)enterButton.disabled=!near;
   onNear(p,p?'🔓 '+p.label+(cleared(data.places.get(p.street))?' ✓':'')+' · '+(local||p.walk?'Explore street':'Enter game'):'Move closer to a stop.');
  }
  g.drawImage(layer,0,0);
  g.fillStyle='#10131c';g.fillRect(x-14,y-3,28,7);
  g.fillStyle='#00ff68';g.fillRect(x-11,y,22,3);
  actor.set(!reduced.matches&&Math.hypot(vx,vy)>12?'walk':'idle');
  actor.face(vx,vy);actor.step(dt);
  g.save();g.translate(Math.round(x),Math.max(0,Math.round(y)-44));
  if(vx<0)g.scale(-1,1);
  actor.draw(g,-16,0,2);g.restore();
  canvas.dataset.x=Math.round(x);canvas.dataset.y=Math.round(y);
 }
 function reset(){keys.clear();vx=vy=0;target=null}
 function frame(t){
  const dt=Math.min(.045,(t-(last||t))/1000);last=t;
  if(document.hidden||document.body.dataset.paused==='yes'||document.querySelector('dialog[open]:not(.walk-modal)'))reset();
  let dx=0,dy=0;
  for(const [a,b] of keys.values()){dx+=a;dy+=b}
  if(target){dx=target.x-x;dy=target.y-y;if(Math.hypot(dx,dy)<5){x=target.x;y=target.y;reset();dx=dy=0;draw(dt)}}
  const dist=Math.hypot(dx,dy)||1,speed=target?Math.min(300,dist*10):195;
  const k=reduced.matches?1:1-Math.exp(-dt*20);
  vx+=(speed*dx/dist-vx)*k;vy+=(speed*dy/dist-vy)*k;
  if(Math.hypot(vx,vy)>.4||dx||dy){
   x=Math.min(947,Math.max(13,x+vx*dt));y=clampY(y+vy*dt);draw(dt);
  }
  raf=requestAnimationFrame(frame);
 }
 function selectDirection(step,key='key'){
  target=null;
  // A tap that starts and ends between frames still produces a short glide.
  if(!keys.size&&Math.hypot(vx,vy)<1){
   vx=step[0]*155;vy=step[1]*155;
   if(reduced.matches){
    x=Math.min(947,Math.max(13,x+step[0]*6));
    y=clampY(y+step[1]*6);draw(0);
   }
  }
  keys.set(key,step);
 }
 const stopGlide=glide(canvas,(a,b)=>a||b?selectDirection([a,b],'drag'):keys.delete('drag'));
 function controls(enter){
  const row=document.createElement('div');row.className='map-walk-controls';
  for(const [text,a,b] of [['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]]){
   const btn=document.createElement('button');btn.className='glide-key';btn.type='button';btn.textContent=text;btn.style.touchAction='none';
   btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);selectDirection([a,b],text)};
   btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>keys.delete(text);
   btn.onclick=e=>{if(!e.detail)target={x:Math.max(13,Math.min(947,x+a*24)),y:clampY(y+b*24)}};
   row.append(btn);
  }
  enterButton=document.createElement('button');enterButton.type='button';enterButton.textContent='Enter nearby place';
  enterButton.onclick=enter;row.append(enterButton);
  return row;
 }
 function placeAt(e){
  const r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)*960/r.width,b=(e.clientY-r.top)*560/r.height;
  const named=island&&labelAt(a/2,b/2);
  const p=named?stops.find(s=>s.street===named):local&&(b<171||b>389)?stops.find(s=>Math.abs(a-s.x)<134&&(b<171)===(s.y<280)):closest(a,b);
  if(p&&p===near){reset();return p;}
  canvas.focus({preventScroll:true});target=p||{x:Math.max(13,Math.min(947,a)),y:clampY(b)};
  return null;
 }
 draw(0);raf=requestAnimationFrame(frame);window.addEventListener('blur',reset);
 return {selectDirection,reset,release:key=>keys.delete(key),nearest:()=>near,controls,placeAt,
  stop(){stopGlide();cancelAnimationFrame(raf);window.removeEventListener('blur',reset)}};
}
