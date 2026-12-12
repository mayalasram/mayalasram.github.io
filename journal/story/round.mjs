import {choices} from './book.mjs';
import {output} from '../../shared/audio/output.mjs';
export const el=(p,tag,text='')=>{const a=document.createElement(tag);a.textContent=text;p.append(a);return a};
export function btn(p,text,f){
 const b=el(p,'button',text);b.type='button';b.onclick=f;return b;
}
let ctx;
export function ping(note){
 if(typeof AudioContext==='undefined'||document.querySelector('.gf-mix')?.getAttribute('aria-pressed')!=='true')return;
 try{
  ctx??=new AudioContext();ctx.resume().catch(()=>{});
  const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime;
  osc.type='triangle';osc.frequency.value=196*2**(note/12);
  env.gain.setValueAtTime(.075,t);env.gain.exponentialRampToValueAtTime(.0001,t+.26);
  osc.connect(env).connect(output(ctx));osc.start();osc.stop(t+.28);
 }catch{/* visual cues remain available */}
}
export function shuffle(list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
export const targets={align:[7],eq:[2,6,4],mirror:[5,5,5],splice:[17]};
export function round(node,c,city,complete){
 const {kind}=c,tn=city==='Tunis';
 const area=el(node,'div'),read=el(area,'p'),box=el(area,'div'),msg=el(area,'p');
 area.className='rt-round';msg.setAttribute('role','status');
 const wrong=(text='Try again')=>{msg.textContent=text;ping(-7)};
 const mark=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const button=(label,fn)=>btn(box,label,fn);
 let pending=[];
 const cleanup=()=>{pending.forEach(clearTimeout);pending=[];area.remove()};
 const win=i=>{cleanup();ping(12);complete(typeof i==='number'?i:null)};
 if(targets[kind]){
  const end=targets[kind],max=kind==='splice'?32:10;
  read.textContent=({align:'Line up the reflection.',eq:'Receipt · 2 / 6 / 4',mirror:'Join all three horizons.',splice:'Rebuild the chair scrape.'})[kind];
  const sliders=end.map((x,i)=>{
   const row=el(box,'label'),g=el(row,'canvas').getContext('2d'),s=el(row,'input');
   g.canvas.width=360;g.canvas.height=46;
   s.type='range';s.min=0;s.max=max;s.value=[0,9,1][i];s.setAttribute('aria-label',kind+' '+(i+1));
   function update(){
    const v=+s.value;g.fillStyle='#13161d';g.fillRect(0,0,360,46);
    for(let a=0;a<=max;a++){
     const left=12+330*a/max;
     g.fillStyle=a===x?'#00ff68':'#5e636c';g.fillRect(left,2,5,a===x?22:7);
     if(kind==='splice'||kind==='align'){
      const height=k=>3+Math.round(13*Math.cos(k*.6)**4);
      g.fillStyle='#32c96a';g.fillRect(left,22-height(a),5,height(a));
      g.fillStyle='#ff80b3';g.fillRect(left,24,5,height(a+v-x));
     }
    }
    g.fillStyle=v===x?'#00ff68':'#ff80b3';g.fillRect(9+330*v/max,22,11,22);
    g.font='bold 16px monospace';g.fillStyle='#fff';g.fillText(v,170,16);
   }
   s.oninput=()=>{update();ping(+s.value)};update();return s;
  });
  button('Check',()=>sliders.every((s,i)=>+s.value===end[i])?win():wrong('Match pink to green.'));
 }else if(kind==='sum'){
  const picked=new Set();read.textContent='0 / 10';
  for(const v of shuffle([2,3,5,8,7])){
   const b=button('◈ '+v,()=>{
    if(picked.has(v))picked.delete(v);else picked.add(v);mark(b,picked.has(v));
    const total=[...picked].reduce((a,b)=>a+b,0);read.textContent=total+' / 10 · '+picked.size+' / 3';
    if(total===10&&picked.size===3)win();else msg.textContent=total>10?'Too heavy':'';
   });
  }
  msg.textContent='Choose three weights totalling ten.';
 }else if(['maze','carry','run'].includes(kind)){
  const run=kind==='run',w=run?3:5,h=run?6:5;
  const walls=run?[0,2,6,7,13,14]:kind==='maze'?[1,3,6,8,13,15,16,18,21]:[2,5,7,9,12,17,19,20];
  let pos=run?16:0,goal=run?1:24;
  read.textContent=run?'Cross three rows through the gaps.':'Reach the green tile.';
  const board=el(box,'div');board.className='rt-board';board.style.gridTemplateColumns='repeat('+w+',1fr)';
  const cells=Array.from({length:w*h},(_,i)=>btn(board,'',()=>move(i)));
  function draw(){
   cells.forEach((b,i)=>{
    b.textContent=i===pos?(run?'▲':kind==='carry'?'♜':'◆'):walls.includes(i)?'▨':i===goal?'★':'·';
    b.disabled=walls.includes(i);b.className=i===goal?'target':i===pos?'here':'';
   });
  }
  function move(i){
   if(i<0||i>=cells.length||walls.includes(i)||Math.abs(i%w-pos%w)+Math.abs(Math.floor(i/w)-Math.floor(pos/w))!==1)return wrong('One tile at a time.');
   pos=i;draw();msg.textContent='';ping(i%12);if(i===goal)win();
  }
  for(const [k,step] of [['←',-1],['↑',-w],['↓',w],['→',1]])button(k,()=>move(pos+step));
  area.onkeydown=e=>{const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-w,ArrowDown:w}[e.key];if(step){e.preventDefault();move(pos+step)}};
  draw();
 }else if(['stairs','rings','route'].includes(kind)){
  const order=kind==='route'?(tn?['Le Bardo','Béja','Jendouba']:['Zemun','Sremski Karlovci','Novi Sad']):kind==='rings'?['◯','○','∘']:['1','2','3','4','5'];
  read.textContent=kind==='route'?order.join(' → '):kind==='stairs'?'Light the steps from 1 to 5.':'Largest ring first.';
  let i=0;
  for(const v of shuffle(order)){
   const b=button(v,()=>{
    if(v!==order[i])return wrong('Try another.');
    mark(b,true);b.disabled=true;msg.textContent='';ping(i*2);if(++i===order.length)win();
   });
   if(kind==='rings')b.style.fontSize=(34-order.indexOf(v)*6)+'px';
  }
 }else if(kind==='dial'){
  let pos=0;
  function dial(n){
   pos=(pos+n)%10;ping(pos);
   read.textContent='●'.repeat(pos)+'○'.repeat(10-pos)+' '+pos+' / 6';
   if(pos===6)win();
  }
  dial(0);button('↻ +2',()=>dial(2));button('↻ +3',()=>dial(3));
 }else if(kind==='memory'||kind==='pairs'){
  const blind=kind==='memory',symbols=blind?['▥','☘','♥']:['♫','◎','⚡'];
  read.textContent=blind?'Find three pairs.':'Connect the matching cable ends.';
  let first=null,score=0;
  for(const symbol of shuffle([...symbols,...symbols])){
   const b=button(blind?'?':symbol,()=>{
    if(b===first)return;
    if(first?.dataset.value!==symbol&&first&&blind){
     first.textContent='?';mark(first,false);first=null;
    }
    b.textContent=symbol;b.dataset.value=symbol;ping(symbols.indexOf(symbol)*4);
    if(!first){first=b;mark(b,true);return}
    if(first.dataset.value!==symbol){mark(first,false);first=null;return wrong()}
    mark(b,true);b.disabled=first.disabled=true;first=null;msg.textContent='';
    if(++score===3)win();
   });
   b.style.fontSize='26px';
  }
 }else if(kind==='drums'){
  const pattern=tn?[0,1,0,2]:[2,0,1,0],pads=['◆','●','▲'];
  const line=pattern.map(i=>pads[i]).join('  ');
  let i=0;read.textContent=line;
  const buttons=pads.map((v,n)=>button(v,()=>{
   ping(n*4);if(pattern[i]!==n){i=0;return wrong('Start the pattern again.')}
   msg.textContent='✓ '.repeat(++i);if(i===4)win();
  }));
  button('Replay pattern',()=>{
   pending.forEach(clearTimeout);pending=[];i=0;
   pattern.forEach((n,j)=>pending.push(setTimeout(()=>{
    if(document.hidden||!box.isConnected)return;
    ping(n*4);buttons.forEach((b,k)=>mark(b,k===n));
   },j*420)));
   pending.push(setTimeout(()=>buttons.forEach(b=>mark(b,false)),1700));
  });
 }else if(kind==='choice'){
  read.textContent='What do you leave in the room?';
  choices.forEach((name,i)=>button(name,()=>win(i)));
 }else if(kind==='fold'||kind==='loop'){
  const fold=kind==='fold',goal=fold?[[0,1,1,0,1],[1,0,0,1,0],[1,0,1,0,0]][c.call]:[1,1,1,0];
  read.textContent=fold?[...goal].reverse().map(x=>x?'●':'○').join(' ')+' │ ?':'● ● ● —';
  const bits=goal.map(()=>0);
  bits.forEach((v,i)=>{
   const b=button('○',()=>{bits[i]^=1;b.textContent=bits[i]?'●':'○';mark(b,bits[i]);ping(i+3)});
  });
  button(fold?'Fold':'Play loop',()=>bits.every((v,i)=>v===goal[i])?win():wrong());
 }else if(kind==='groove'){
  read.textContent='↑ ↑ ↑';
  for(const initial of [1,3,2]){
   let a=initial;const b=button('↑→↓←'[a],()=>{
    a=(a+1)%4;b.textContent='↑→↓←'[a];mark(b,a===0);ping(a*2);
    if(box.querySelectorAll('[aria-pressed=true]').length===3)win();
   });
  }
 }else if(kind==='dawn'){
  read.textContent='The last sound is yours to leave alone.';
  button('Set the recorder down',()=>win());
 }
 box.querySelector('button:not(:disabled),input')?.focus({preventScroll:true});
 return cleanup;
}
