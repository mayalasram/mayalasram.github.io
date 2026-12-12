import {cast,acts,choices,endings,ending} from './book.mjs';
import {chapter,clear,fresh,key,valid} from './score.mjs';
import {round,btn,el,ping} from './round.mjs';
import {paint} from '../../shared/walk/scenery.js?v=crate1';
import {cities} from '../../shared/walk/routes.js?v=crate1';
import {createActor} from '../../shared/characters/sprites.js?v=duet2';

const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('player.css',import.meta.url);document.head.append(sheet);
const memory=new Map();
function notes(p,title){
 const d=el(p,'details');el(d,'summary',title);return d;
}
function skyline(canvas,city,role,stop){
 const place=cities[city].places.get(stop),g=canvas.getContext('2d');
 const tile=document.createElement('canvas');canvas.width=tile.width=480;canvas.height=tile.height=180;
 paint(tile.getContext('2d'),city,place);
 const pair=cast[city==='tunis'?'Tunis':'Belgrade'].map((name,i)=>createActor(city==='tunis'?name:name.toLowerCase(),i===role));
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(){
  g.drawImage(tile,0,0);
  pair.forEach((actor,i)=>{
   const ghost=i!==role;
   g.save();g.globalAlpha=ghost ? .38 : 1;actor.set('idle');actor.step(.18);
   actor.draw(g,ghost?286:177,92,3);g.restore();
  });
  g.fillStyle='#141720';g.fillRect(0,158,480,22);
  g.font='bold 13px monospace';g.fillStyle='#00ff68';g.fillText(place.name,9,173);
 }
 draw();const t=still?null:setInterval(()=>{if(!document.hidden)draw()},180);
 return ()=>clearInterval(t);
}
export function storyButton(city,state,session,quiet){
 const b=document.createElement('button');b.type='button';b.textContent='▶ Main story';
 b.onclick=()=>{
  quiet?.();
  const d=el(document.body,'dialog');d.className='rt-modal';d.setAttribute('aria-label','Room tone');
  d.onkeydown=e=>e.stopPropagation();
  const shell=el(d,'div');btn(shell,'Back to map',()=>d.close());
  const role=Number(['vuk','zoufri'].includes(String(state.character).toLowerCase()));
  const dispose=play(el(shell,'section'),city,role,session?.guest?null:session?.exitKey||'direct',state.items||[]);
  d.onclose=()=>{dispose();d.remove();b.focus()};d.showModal();
 };
 return b;
}

export function play(root,city,role,slot,extras=[]){
 root.className='rt';const id=key(city,role,slot);
 let s=fresh(),cache=null,writable=slot!==null,stop=()=>{},cleanup=()=>{},timers=[],answer='';
 if(writable){
  try{
   cache=localStorage.getItem(id);
   if(cache!==null){const saved=JSON.parse(cache);if(!valid(saved))throw Error();s=saved}
  }catch{writable=false}
 }else s=memory.get(id)||fresh();
 function save(next){
  s=next;
  if(slot===null){memory.set(id,s);return}
  if(!writable)return;
  try{
   if(localStorage.getItem(id)!==cache)throw Error();
   const json=JSON.stringify(s);localStorage.setItem(id,json);cache=json;
  }catch{writable=false}
 }
 function dispose(){stop();cleanup();timers.forEach(clearTimeout);timers=[]}
 function echo(container,n){
  const c=chapter(city,n),panel=notes(container,'Echo '+n);
  panel.ontoggle=()=>{
   if(!panel.open)return;
   const sound=[0,n%9,(n+4)%12,0];
   sound.forEach((v,i)=>timers.push(setTimeout(()=>{
    if(panel.open&&panel.isConnected&&!document.hidden)ping(v);
   },i===3?1100:i*200)));
  };
  el(panel,'p',c.echo);
  if(city==='Belgrade'&&n===3)el(panel,'p','When the booth goes quiet, a thin tone remains. It does not ask you to rewrite the night. It asks you to live with having heard it.');
  if(city==='Tunis'){
   for(const [at,item,text] of [[1,'zou-windscreen','The wind drops. Two scrapes, a chair each.'],[14,'manar-vinyl','The silent bar is on both records. The groove never stopped.'],[16,'bamboo-swatch','The woven seat answers the knock. The room was never empty.']])
    if(at===n&&extras.includes(item))el(panel,'em',text);
  }
  el(panel,'p',c.clue);
 }
 function render(n,won=false){
  dispose();root.replaceChildren();
  const c=chapter(city,n),hero=el(root,'header');
  el(hero,'strong',city+' / '+cast[city][role]+' · '+s.done+' / 20');
  el(hero,'small',slot===null?'Guest · memory only':writable?'Local story · autosave':'Storage conflict · progress in memory only');
  const progress=el(root,'progress');progress.max=20;progress.value=s.done;
  const board=notes(root,'Chapters & objects');
  el(board,'p','Only the story is sequential. All streets, artists and shops are optional.');
  for(let j=1;j<=20;j++){
   const row=chapter(city,j),line=el(board,'div');line.className='rt-line';
   const b=btn(line,(j<=s.done?'✓ ':j===s.done+1?'🔓 ':'🔒 ')+j+' · '+row.name,()=>render(j,j<=s.done));
   b.disabled=j>s.done+1;
   if(j<=s.done){el(line,'small',row.item);echo(line,j)}
  }
  el(root,'small',acts[Math.floor((n-1)/5)]);
  const title=el(root,'h2',n+' · '+c.name);title.tabIndex=-1;
  const canvas=el(root,'canvas');canvas.setAttribute('aria-label',c.title);
  stop=skyline(canvas,city.toLowerCase(),role,c.stop);
  const work=el(root,'section');
  if(!won){
   if(n===1)el(work,'p','Someone cut seventeen seconds from a recording. What did the other person say before leaving?');
   if(n>1){
    const prev=chapter(city,n-1);
    el(work,'em',prev.item);el(work,'small',prev.use);
   }
   el(work,'p',c.scene);
   const hint=notes(work,'Hint');el(hint,'p',c.hint);
   if(n===11)el(hint,'p','This choice returns at dawn. All three endings stay open.');
   const playArea=el(work,'div');
   function start(){
    cleanup();playArea.replaceChildren();
    cleanup=round(playArea,{...c,call:s.call},city,call=>{
     if(n>s.done)save(clear(s,n,call));
     render(n,true);
    });
    btn(playArea,'Retry',start).className='rt-minor';
   }
   if(n===20){
    el(work,'p','Choose the object that brings the first sound back.');
    const choose=el(playArea,'div');
    for(const i of [4,0,10])btn(choose,s.items[i],()=>i===0?start():el(choose,'small','Look for the time on the very first strip.'));
   }else start();
  }else{
   el(work,'strong','✓ '+c.item);el(work,'p',c.use);
   if(n===11)el(work,'p',choices[s.call]);
   if(n===19){el(work,'p',c.echo);el(work,'p',c.clue)}
   echo(work,n);
   if(n<20){
    btn(work,'Next →',()=>render(n+1,n<s.done)).className='rt-primary';
    if(n!==11)btn(work,'Replay',()=>render(n));
   }else dawn(work);
  }
  if(root.isConnected&&root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
 }
 function dawn(work){
  el(work,'h2','Dawn · the last question');
  const label=el(work,'label','“What can you give someone you love that they never have to give back?”');
  const text=el(label,'textarea');text.maxLength=180;text.value=answer;
  text.oninput=()=>{answer=text.value};el(work,'small','Your line is private and never saved.');
  const controls=el(work,'div'),out=el(work,'div');
  function show(i){
   out.replaceChildren();
   el(out,'h2',endings[i]);
   ending(city,role,s.call,i,answer).forEach(line=>el(out,'p',line));
   el(out,'strong','ROOM TONE / 20 · 20');
   out.tabIndex=-1;out.focus();
  }
  endings.forEach((name,i)=>btn(controls,name,()=>{save({...s,finish:i});show(i)}));
  if(s.finish!==null)show(s.finish);
 }
 render(s.done||1,!!s.done);
 return dispose;
}
