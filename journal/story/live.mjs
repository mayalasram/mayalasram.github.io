import {make,step,shuffleCards,target} from './motion.mjs?v=flight1';
import {words as w} from './takes.mjs';
import {btn,el,ping} from './round.mjs';

const tips={
 lens:['Aligne les deux moitiés. Appuie sur Action dans le vert. Garde le cadre stable.','Align the two halves. Press Action in green. Keep the frame steady.'],
 fold:['Superpose les reflets. Appuie sur Action dans le vert entre les plis.','Match reflections. Tap Action in green between folds.'],
 tune:['Suis le signal mobile. Appuie sur Action dans le vert à chaque fréquence.','Track the moving signal. Tap Action in green at each frequency.'],
 mix:['Accorde les trois bandes. Appuie sur Action dans le vert à chaque piste.','Tune three bands. Tap Action in green after each track.'],
 splice:['Aligne les ondes. Appuie sur Action dans le vert pour chaque coupe.','Align the waves. Tap Action in green for each cut.'],
 till:['Rattrape les tickets avec la barre verte en maintenant Action. Fais 10 exactement.','Hold Action to catch tickets with the green bar. Make exactly 10.'],
 jump:['Prends les cinq bobines dans l’ordre et rejoins le drapeau. Saute sur le parasite rose.','Collect five reels in order and reach the flag. Jump on the pink glitch.'],
 walk:['Suis les pièces dorées. Garde ta protection près du signal rose.','Follow the gold coins. Hold guard near the pink signal.'],
 carry:['Suis les repères. Arrête-toi avant de tourner ou maintiens Équilibre.','Follow the markers. Stop before turning or hold Balance.'],
 route:['Traverse le labyrinthe en suivant les arrêts numérotés.','Cross the maze by following the numbered stops.'],
 duel:['Approche et frappe. Au signal rose, maintiens Garde, puis relâche et riposte.','Close in and strike. Hold Guard on pink, then release and counter.'],
 beat:['Appuie quand chaque disque atteint la ligne. Laisse passer les silences.','Tap as each disc crosses the line. Leave the rests empty.'],
 memory:['Mémorise les trois paires. Touche les images ou utilise les flèches et Action.','Memorize three pairs. Tap the frames or use arrows and Action.'],
 dawn:['Appuie sur Poser pour poser le magnétophone. Écoute la pièce.','Tap to put down the recorder. Listen to the room.']
};
export function live(parent,canvas,reel,c,win){
 const s=make(c.n,c.call),mode=s.mode;
 if(mode==='memory')shuffleCards(s);
 const help=el(parent,'p',w(...tips[mode]));help.className='film-task';
 const pad=el(parent,'div');pad.className='film-pad';
 const held=new Map(),abort=new AbortController(),signal=abort.signal;
 const status=el(parent,'small');status.setAttribute('role','status');
 let capture=0,press=false,paused=false,done=false,raf,last=0;
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyQ:'left',KeyA:'left',KeyD:'right',KeyW:'up',KeyZ:'up',KeyS:'down',Space:'action',KeyX:'guard'};
 const labels={left:'←',right:'→',up:'↑',down:'↓',guard:mode==='carry'?w('Équilibre','Balance'):w('Garde','Guard'),
 action:mode==='jump'?w('Saut','Jump'):mode==='duel'?w('Frappe','Strike'):mode==='beat'?w('Tempo','Beat'):mode==='dawn'?w('Poser','Set down'):'Action'};
 const arrows=['left','right'],four=['walk','carry','route','memory'].includes(mode);
 const controls=four?['left','up','down','right']:['beat','dawn'].includes(mode)?[]:arrows;
 if(['duel','carry','walk'].includes(mode))controls.push('guard');
 if(!['walk','carry','route'].includes(mode))controls.push('action');
 let finger=null;
 function clear(){finger=null;capture=0;held.clear();press=false}
 function down(id,key){
  if(paused||done||held.has(id))return;
  held.set(id,key);if(key==='action'){
   press=true;
   if(s.targets||mode==='dawn')capture=mode==='dawn'?1.75:.62;
  }
 }
 function pointer(node,key){
  node.onpointerdown=e=>{
   e.preventDefault();node.setPointerCapture(e.pointerId);down(e.pointerId,key);
  };
  node.onlostpointercapture=node.onpointercancel=node.onpointerup=e=>held.delete(e.pointerId);
 }
 const buttons={};
 for(const key of controls){
  const b=btn(pad,labels[key],e=>{if(e.detail===0){down('tap',key);setTimeout(()=>held.delete('tap'),110)}});
  b.dataset.key=key;b.setAttribute('aria-label',({left:w('Gauche','Left'),right:w('Droite','Right'),up:w('Haut','Up'),down:w('Bas','Down')})[key]||labels[key]);
  buttons[key]=b;pointer(b,key);
 }
 canvas.tabIndex=0;canvas.setAttribute('aria-label',help.textContent);
 canvas.focus({preventScroll:true});canvas.scrollIntoView({block:'nearest'});
 canvas.classList.add('film-live');
 if(mode==='memory')canvas.onpointerdown=e=>{
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*480/r.width-60,y=(e.clientY-r.top)*224/r.height-37;
  if(!paused&&!s.wait&&x>=0&&y>=0&&x<372&&y<174&&x%124<109&&y%87<72){s.index=Math.floor(y/87)*3+Math.floor(x/124);press=true}
 };
 else if(s.targets)canvas.onpointerdown=canvas.onpointermove=e=>{
  if(paused||!e.buttons)return;
  const r=canvas.getBoundingClientRect();s.pos=Math.max(0,Math.min(1,((e.clientX-r.left)*480/r.width-55)/370));
 };
 else if(controls.includes('left')){
  help.textContent+=' '+w('Glisse pour te déplacer.','Drag to move.');
  canvas.onpointerdown=e=>{
   if(paused)return;
   e.preventDefault();canvas.setPointerCapture(e.pointerId);
   if(finger){if(buttons.action)down(e.pointerId,'action');return}
   finger={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  canvas.onpointermove=e=>{
   if(finger?.id!==e.pointerId||paused)return;
   const x=e.clientX-finger.x,y=e.clientY-finger.y;
   held.delete('drag');
   if(mode==='jump'&&y< -24){press=true;finger.y=e.clientY}
   if(four&&Math.abs(y)>Math.max(6,Math.abs(x)))held.set('drag',y<0?'up':'down');
   else if(Math.abs(x)>5)held.set('drag',x<0?'left':'right');
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   held.delete(e.pointerId);
   if(finger?.id===e.pointerId){finger=null;held.delete('drag')}
  };
 }else if(controls.includes('action'))pointer(canvas,'action');
 const accessible=el(parent,'small',w('Clavier · flèches','Keyboard · arrows')+(buttons.action?' · '+w('Espace','Space')+' = '+labels.action:'')+(buttons.guard?' · X = '+labels.guard:''));
 accessible.className='film-keys';
 const pause=btn(parent,w('Pause','Pause'),()=>toggle(!paused));
 function toggle(flag){
  clear();paused=flag;last=0;pause.textContent=flag?w('Reprendre','Resume'):'Pause';
  if(!flag)canvas.focus({preventScroll:true});
 }
 document.addEventListener('keydown',e=>{
  if(!parent.isConnected||document.querySelector('.gf-exit[open],.gf-guide[open]')||!parent.closest('.rt')?.contains(e.target))return;
  if(e.code==='KeyP'){if(!e.repeat)toggle(!paused);return}
  if(e.target.closest('input,select,textarea,summary,button')&&!e.target.dataset.key)return;
  if(controls.includes(keys[e.code])){e.preventDefault();e.stopPropagation();if(!e.repeat)down(e.code,keys[e.code])}
 },{signal,capture:true});
 window.addEventListener('keyup',e=>held.delete(e.code),{signal});
 window.addEventListener('blur',()=>toggle(true),{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(true)},{signal});
 function end(){
  done=true;abort.abort();cancelAnimationFrame(raf);clear();canvas.classList.remove('film-live');
  canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=null;
 }
 function tick(now){
  if(done)return;
  if(!paused&&(document.querySelector('.gf-exit[open],.gf-guide[open]')||document.body.dataset.paused==='yes'||parent.closest('dialog:not([open])')))toggle(true);
  if(!paused){
   const input=Object.fromEntries([...held.values()].map(k=>[k,true]));
   if(capture>0)input.action=true;
   for(const k of controls)buttons[k].classList.toggle('held',!!input[k]);
   const score=s.score,life=s.life;
   let dt=last?Math.min(.067,(now-last)/1000):1/60;
   while(dt>0){
    const slice=Math.min(dt,1/90);step(s,{...input,press},slice);capture=Math.max(0,capture-slice);press=false;dt-=slice;
   }
   if(score!==s.score)capture=0;
   if(score!==s.score||life!==s.life){
    ping(s.score>score?4+s.score:0);
    status.textContent=life>s.life?w('Vies · ','Lives · ')+s.life:mode==='beat'&&!s.score?w('Reprends au début du motif.','Start the pattern again.'):s.score?'✓ '+s.score:'';
   }
   if(mode==='beat'&&Math.floor(s.t*1.96)!==s.cursor){s.cursor=Math.floor(s.t*1.96);ping(s.cursor%2?0:5)}
   reel.play(s);
   if(s.win){end();win(null);return}
   if(s.lost){
    end();pad.remove();pause.remove();accessible.remove();
    help.textContent=w('On refait la prise ? Tes chapitres sont conservés.','Another take? Your chapters are safe.');
    parent.querySelector('.rt-minor')?.focus();return;
   }
  }
  last=now;raf=requestAnimationFrame(tick);
 }
 raf=requestAnimationFrame(tick);return end;
}
