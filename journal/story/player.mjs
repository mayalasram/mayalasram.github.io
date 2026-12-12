import {airport} from './arrival.mjs';
import {cast,acts,choices,endings,ending} from './book.mjs';
import {chapter,clear,fresh,key,valid} from './score.mjs';
import {round,btn,el,ping} from './round.mjs';
import {reel} from './film.mjs?v=flight1';
import {take,words as w} from './takes.mjs';
import {live} from './live.mjs?v=flight1';
import {chatter,hush} from '../../shared/audio/chatter.mjs';

const sheet=document.createElement('link');
sheet.rel='stylesheet';sheet.href=new URL('player.css?v=flight1',import.meta.url);document.head.append(sheet);
const memory=new Map();
function notes(p,title){
 const d=el(p,'details');el(d,'summary',title);return d;
}
export function storyButton(city,state,session,quiet){
 const b=document.createElement('button');b.type='button';b.textContent='▶ Main story';b.dataset.story='';
 b.onclick=()=>{
  quiet?.();
  const d=el(document.body,'dialog');d.className='rt-modal';d.setAttribute('aria-label','Room tone');
  d.onkeydown=e=>e.stopPropagation();
  const shell=el(d,'div');btn(shell,'Back to map',()=>d.close());
  const role=Number(['vuk','zoufri'].includes(String(state.character).toLowerCase()));
  const dispose=play(el(shell,'section'),city,role,session?.guest?null:session?.exitKey||'direct',state.items||[]);
  d.onclose=()=>{dispose();d.remove();b.focus()};d.showModal();d.querySelector('.rt-primary')?.focus({preventScroll:true});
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
 function dispose(){stop();hush();cleanup();timers.forEach(clearTimeout);timers=[]}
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
  dispose();root.replaceChildren();root.classList.remove('shooting');
  const c=chapter(city,n),hero=el(root,'header');
  el(hero,'strong',city+' / '+cast[city][role]+' · '+s.done+' / 20');
  el(hero,'small',slot===null?'Guest · memory only':writable?'Local story · autosave':'Storage conflict · progress in memory only');
  const progress=el(root,'progress');progress.max=20;progress.value=s.done;
  const board=notes(root,'Chapters & objects');
  btn(board,w('00 · La valise perdue','00 · Lost luggage'),openArrival);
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
  const film=reel(canvas,city,role,c),beat=take(city,n,role,s.call,document.documentElement.lang==='fr');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf,begin=performance.now();
  function animate(now){
   const t=reduced?3.3:Math.min(6,(now-begin)/1000);
   film.cut(t,beat.who,won);
   if(!reduced&&t<6)raf=requestAnimationFrame(animate);
  }
  animate(begin);stop=()=>cancelAnimationFrame(raf);
  const work=el(root,'section');work.className='film-work';
  if(!won){
   const intro=el(work,'div');intro.className='film-caption';
   if(beat.pre){
    const opening=el(intro,'p',beat.pre);
    canvas.before(opening);
    opening.className='film-pre';
   }
   el(intro,'strong',cast[city][beat.who]+'  /  '+beat.thought);
   const bubble=el(root,'blockquote',beat.line);
   bubble.className='film-speech speaker-'+beat.who;
   canvas.after(bubble);
   if(document.querySelector('.gf-mix')?.getAttribute('aria-pressed')==='true')chatter(cast[city][beat.who],beat.line,.42);
   const playArea=el(work,'div');
   const hint=notes(work,w('Carnet de tournage','Production notes'));
   if(n>1){
    const prev=chapter(city,n-1);el(hint,'em',prev.item);el(hint,'small',prev.use);
   }
   el(hint,'p',c.scene);
   if(n===11)el(hint,'p','This choice returns at dawn. All three endings stay open.');
   const complete=call=>{
    if(n>s.done)save(clear(s,n,call));
    render(n,true);
   };
   function start(calm=false){
    cleanup();stop();hush();bubble.hidden=true;intro.hidden=true;hint.open=false;playArea.replaceChildren();
    root.classList.toggle('shooting',!calm);
    const launch=()=>{
     if(calm||n===11){
      film.cut(4,beat.who,false);
      cleanup=round(playArea,{...c,call:s.call},city,complete);
     }else cleanup=live(playArea,canvas,film,{...c,call:s.call},complete);
     btn(playArea,'Retry',()=>start(calm)).className='rt-minor';
     btn(playArea,w('Revoir la scène','Replay scene'),()=>render(n));
     if(n!==11)btn(playArea,calm?w('Mode action','Action mode'):w('Mode calme','Relaxed mode'),()=>start(!calm));
     if(calm)el(playArea,'small',c.hint);
    };
    if(n===20){
     film.cut(4,beat.who,false);
     el(playArea,'p','Choose the object that brings the first sound back.');
     const choose=el(playArea,'div'),feedback=el(playArea,'small');
     for(const i of [4,0,10])btn(choose,s.items[i],()=>{
      if(i===0){playArea.replaceChildren();launch()}else feedback.textContent='Look for the time on the very first strip.';
     });
    }else launch();
   }
   btn(playArea,n===11?w('Répondre','Respond'):w('Jouer la scène','Play scene'),()=>start(n===11)).className='rt-primary';
   if(n!==11)btn(playArea,w('Mode calme','Relaxed mode'),()=>start(true));
   if(n===1)el(hint,'small',w('Mode calme : les mêmes objets et la même fin, avec des énigmes sans chronomètre.','Relaxed mode keeps your objects and endings with untimed puzzles.'));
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
  if(root.closest('dialog')?.open)root.closest('dialog').scrollTop=0;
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
 const arrivalId='gf.arrival.1/'+id;
 let seen=s.done>0||memory.has(arrivalId);
 if(writable)try{seen ||= localStorage.getItem(arrivalId)!==null}catch{}
 function openArrival(){
  dispose();root.classList.remove('shooting');
  cleanup=airport(root,city,role,won=>{
   const mark=won?'found':'skipped';
   memory.set(arrivalId,mark);
   if(writable)try{
    if(localStorage.getItem(arrivalId)!=='found')localStorage.setItem(arrivalId,mark);
   }catch{/* tab only */}
   render(s.done||1,!!s.done);
  });
 }
 if(seen)render(s.done||1,!!s.done);else openArrival();
 return dispose;
}
