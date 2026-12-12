import {arrival,advance} from './belt.mjs';
import {terminal} from './terminal.mjs';
import {words as w} from './takes.mjs';
import {btn,el,ping} from './round.mjs';

export function airport(root,city,role,finish){
 root.replaceChildren();root.classList.add('airport');
 const abort=new AbortController(),signal=abort.signal;
 const title=el(root,'h2',city==='Tunis'?'Tunis–Carthage':'Belgrade · Nikola Tesla');
 title.tabIndex=-1;
 const stage=el(root,'canvas'),view=terminal(stage,city,role);
 stage.tabIndex=0;stage.className='arrival-view';
 const speech=el(root,'p');speech.setAttribute('role','status');
 const controls=el(root,'div');controls.className='arrival-controls';
 const tools=el(root,'div');
 let phase='land',s=arrival(),time=0,last=0,raf,paused=false,jump=false,stick=null,axis=0,released=false;
 const keys=new Set(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const skip=btn(tools,w('Passer le prologue','Skip prologue'),()=>finish(false));
 const pause=btn(tools,'Pause',()=>toggle(!paused));
 function clear(){keys.clear();axis=0;jump=false;stick=null}
 function toggle(flag){
  clear();paused=flag;last=0;pause.textContent=flag?w('Reprendre','Resume'):'Pause';
  if(!flag)stage.focus({preventScroll:true});
 }
 function thumb(node){
  node.style.touchAction='none';
  node.onpointerdown=e=>{
   if(phase!=='play'||paused)return;
   e.preventDefault();node.setPointerCapture(e.pointerId);
   const r=node.getBoundingClientRect();
   if(stick||node===stage&&e.clientX>r.left+r.width*.53){jump=true;return}
   stick={id:e.pointerId,x:node===stage?e.clientX:r.left+r.width/2,y:e.clientY};
   axis=node===stage?0:Math.max(-1,Math.min(1,(e.clientX-stick.x)/36));
  };
  node.onpointermove=e=>{
   if(stick?.id!==e.pointerId)return;
   const dx=e.clientX-stick.x;
   if(stick.y-e.clientY>27){jump=true;stick.y=e.clientY}
   axis=Math.abs(dx)<4?0:Math.max(-1,Math.min(1,dx/30));
   node.style.setProperty('--thumb',axis*37+'px');
  };
  node.onlostpointercapture=node.onpointerup=node.onpointercancel=e=>{
   if(stick?.id===e.pointerId){axis=0;stick=null;node.style.setProperty('--thumb','0px')}
  };
 }
 thumb(stage);
 function scene(next){
  phase=next;if(next==='play')ping(3);time=0;clear();controls.replaceChildren();last=0;
  skip.hidden=pause.hidden=next==='found';
  if(next==='land'){
   speech.textContent=view.air+w(' a égaré ma valise. Mon matériel est dedans ! Je reconnais le bruit des roues…',' lost my bag. My gear is inside! I know the sound of those wheels…');
   btn(controls,w('Suivre le bruit','Follow the sound'),()=>scene('play')).className='rt-primary';
  }else if(next==='play'){
   speech.textContent=w('Glisse à gauche de l’image pour courir. Touche à droite pour sauter. Évite le chariot rouge.','Drag on the left to run. Tap on the right to jump. Avoid the red cart.');
   const rail=el(controls,'div',w('Glisser','Slide'));rail.className='arrival-rail';thumb(rail);
   const action=btn(controls,w('Saut','Jump'),e=>{if(!paused&&!e.detail)jump=true});
   action.className='rt-primary';action.onpointerdown=e=>{e.preventDefault();if(!paused)jump=true};
   stage.focus({preventScroll:true});
   stage.scrollIntoView({block:'nearest'});
  }else{
   speech.textContent=w('Ah, enfin ma valise ! Sur l’étiquette, quelqu’un a écrit « 00:17 ».','My suitcase, finally! Someone wrote “00:17” on the tag.');
   btn(controls,w('Ouvrir la valise','Open the bag'),()=>finish(true)).className='rt-primary';
   btn(controls,w('Rejouer','Replay'),()=>{s=arrival();scene('land')});
  }
  stage.setAttribute('aria-label',speech.textContent+w(' · Clavier : gauche, droite et espace.',' · Keyboard: left, right and space.'));
  view.draw(s,phase,0);
 }
 scene('land');
 document.addEventListener('keydown',e=>{
  if(phase!=='play'||!root.contains(e.target)||e.target.closest('button'))return;
  if(!['ArrowLeft','ArrowRight','KeyQ','KeyA','KeyD','Space','ArrowUp'].includes(e.code))return;
  e.preventDefault();e.stopPropagation();keys.add(e.code);
  if(!paused&&!e.repeat&&['ArrowUp','Space'].includes(e.code))jump=true;
 },{capture:true,signal});
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal});
 window.addEventListener('blur',()=>{if(phase==='play')toggle(true)},{signal});
 const observer=new ResizeObserver(()=>{view.resize();view.draw(s,phase,time)});
 observer.observe(stage);
 function frame(now){
  if(released)return;
  if(!paused&&phase==='play'&&(document.hidden||document.querySelector('.gf-exit[open],.gf-guide[open]')))toggle(true);
  if(!paused){
   let dt=last?Math.min(.09,(now-last)/1000):0;time+=dt;
   if(phase==='play'){
    const dx=keys.has('ArrowRight')||keys.has('KeyD')?1:keys.has('ArrowLeft')||keys.has('KeyA')||keys.has('KeyQ')?-1:axis;
    const count=s.items.size,falls=s.falls,check=s.check;
    while(dt>0){const d=Math.min(dt,1/120);advance(s,dx,jump,d);dt-=d;jump=false}
    if(check<s.check)ping(10);else if(count<s.items.size)ping(7);
    if(s.falls>falls)speech.textContent=w('Reprise au dernier tapis. Glisse et saute juste avant le bord.','Back at the last belt. Slide and jump just before the edge.');
    if(s.won){ping(12);scene('found')}
   }
   if(phase==='play'||time<6) view.draw(s,phase,still&&phase!=='play'?4.8:time);
  }
  last=now;raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
 return ()=>{released=true;cancelAnimationFrame(raf);abort.abort();observer.disconnect();root.classList.remove('airport')};
}
