import {speech,localExit} from '../../shared/characters/speech.js?v=say2';
import {output as gfOutput} from '../../shared/audio/output.mjs';
import {chatter,hush} from '../../shared/audio/chatter.mjs';
import {barberEntry} from './barber.mjs?v=say2';
import {brief} from '../../shared/shell/brief.mjs';
import {drawPose} from '../../shared/characters/sprites.js?v=zou1';
import {takes,item,award,verdict} from './logic.mjs';

const asset=file=>new URL(file,import.meta.url).href;
function add(parent,tag,text=''){
 const el=document.createElement(tag);
 el.textContent=text;parent.append(el);return el;
}
function button(parent,text,fn){
 const b=add(parent,'button',text);b.type='button';b.onclick=fn;return b;
}
function room(root){
 const head=add(root,'header');
 const logo=add(head,'img');logo.src=asset('logo.png');logo.alt='The Good Tone Studio';
 const scene=add(head,'canvas');scene.width=184;scene.height=74;
 scene.setAttribute('aria-label','Zou · Film dialogue editor');
 const g=scene.getContext('2d');
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 box(0,0,184,74,'#252831');
 for(let x=0;x<184;x+=5)box(x,0,2,74,'#393a42');
 box(66,7,84,43,'#101117');box(69,10,78,37,'#25363d');
 for(let i=0;i<73;i++){
  const h=Math.round(1+Math.abs(Math.sin(i*2)*Math.cos(i*.15))*10);
  box(72+i,24-h,1,h*2,'#32c96a');box(72+i,39,1,i%6+1,'#fa85ad');
 }
 box(106,10,1,37,'white');
 for(const x of [46,153]){
  box(x,23,17,27,'#11131a');box(x+6,26,5,4,'#bbbcc4');
  box(x+3,33,11,12,'#60616a');box(x+6,36,5,6,'#11131a');
 }
 box(28,50,156,24,'#555864');
 for(let i=0;i<28;i++){box(39+i*5,54,2,15,'#16171c');box(38+i*5,55+i*7%12,4,3,i%3?'#dad7cc':'#00ff68')}
 let raf;
 function animate(t){
  box(0,0,45,74,'#252831');
  drawPose(g,'npc:zou','talk',Math.floor(t/210)%4,1,10,3);
  for(let i=0;i<2;i++){
   box(173+i*5,10,3,36,'#121820');
   const height=Math.round(15+12*Math.sin(t/170+i)*Math.cos(t/345));
   box(173+i*5,46-height,3,height,'#00ff68');
  }
  const step=Math.floor(t/42)%73;
  box(72,11,73,2,'#25363d');box(72+step,11,3,2,'#ff82af');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(animate);
 }
 animate(0);root.addEventListener('close',()=>cancelAnimationFrame(raf),{once:true});
}
function editor(dialog,take){
 const audio=add(dialog,'audio');audio.src=asset('take.mp3');audio.loop=true;audio.preload='none';
 let ctx,bell,bypass=false,closed=false;
 const transport=add(dialog,'div');
 const listen=button(transport,'▶ Listen',async()=>{
  hush();if(!audio.paused){stop();return}
  try{
   if(!ctx){
    ctx=new AudioContext();
    const ring=ctx.createBiquadFilter();bell=ctx.createBiquadFilter();
    ring.type=bell.type='peaking';ring.Q.value=bell.Q.value=8;
    ring.frequency.value=take.hz;ring.gain.value=take.db;
    const level=ctx.createGain();level.gain.value=.18;
    ctx.createMediaElementSource(audio).connect(ring).connect(bell).connect(level).connect(gfOutput(ctx));
   }
   document.dispatchEvent(new Event('gf:audio-enable'));
   update();await ctx.resume();if(closed)return;
   await audio.play();listen.textContent='■ Stop';
  }catch{if(!closed)message.textContent='Use the graph without sound.'}
 });
 audio.onpause=()=>{listen.textContent='▶ Listen'};
 const compare=button(transport,'A / Original',()=>{
  bypass=!bypass;compare.textContent=bypass?'B / Edited':'A / Original';update();
 });
 const plot=add(dialog,'canvas');plot.width=340;plot.height=80;
 plot.setAttribute('aria-label','Pink peak · white cursor · green correction');
 const g=plot.getContext('2d');
 function slider(label,max,step){
  const row=add(dialog,'label');add(row,'span',label);
  const output=add(row,'output'),s=add(row,'input');
  s.type='range';s.min=step===25?250:0;s.max=max;s.step=step;s.value=s.min;
  s.oninput=()=>{message.textContent='';bypass=false;compare.textContent='A / Original';update()};
  return {output,s};
 }
 const guide=add(dialog,'strong');guide.setAttribute('role','status');
 const freq=slider('1 · Frequency',3000,25),gain=slider('2 · Cut',12,1);
 const choices=add(dialog,'div');
 for(const hz of [500,1250,2500])button(choices,hz+' Hz',()=>{freq.s.value=hz;freq.s.oninput()});
 choices.before(freq.s.parentElement);choices.after(gain.s.parentElement);
 for(const db of [6,9,12])button(dialog,'−'+db+' dB',()=>{gain.s.value=db;gain.s.oninput()});
 function update(){
  const f=+freq.s.value,d=bypass?0:+gain.s.value;
  const next=bypass?'Compare the original, then switch back to B.':f!==take.hz?
    (f<take.hz?'1 · Move right to the pink peak.':'1 · Move left to the pink peak.'):
    d<take.db?'2 · Increase the cut.':d>take.db?'2 · Reduce the cut.':'3 · Matched! Check the mix.';
  if(guide.textContent!==next)guide.textContent=next;
  freq.output.textContent=f+' Hz';gain.output.textContent='−'+d+' dB';
  if(bell){bell.frequency.setTargetAtTime(f,ctx.currentTime,.012);bell.gain.setTargetAtTime(-d,ctx.currentTime,.012)}
  g.fillStyle='#11121a';g.fillRect(0,0,340,80);
  // Schematic of the two bell filters, usable without audio.
  for(let x=5;x<=335;x++){
   const hz=250+(x-5)/.12;
   for(const [centre,db,color] of [[take.hz,take.db,'#ff81ac'],[f,-d,'#00ff68']]){
    g.fillStyle=color;g.fillRect(x,39-3*db/(1+Math.pow(16*(hz-centre)/centre,2)),1,2);
   }
  }
  g.fillStyle='white';g.fillRect(5+(f-250)*.12,0,1,80);
 }
 update();
 const message=add(dialog,'p');message.setAttribute('role','status');
 function stop(){audio.pause();listen.textContent='▶ Listen'}
 button(dialog,'Check the mix',()=>{
  if(bypass){message.textContent='Switch to the edited take first.';return}
  const issue=verdict(take,+freq.s.value,+gain.s.value);
  if(issue){message.textContent=issue;return}
  stop();dialog.dispatchEvent(new Event('repaired'));
 });
 button(dialog,'Zou’s hint',()=>{message.replaceChildren();add(message,'span','Match the pink peak.');add(message,'strong',' '+take.hz+' Hz / −'+take.db+' dB')});
 function quiet(){if(document.hidden)stop()}
 document.addEventListener('gf:exit-open',stop);document.addEventListener('visibilitychange',quiet);window.addEventListener('pagehide',stop);
 dialog.addEventListener('close',()=>{
  closed=true;stop();ctx?.close();document.removeEventListener('gf:exit-open',stop);document.removeEventListener('visibilitychange',quiet);window.removeEventListener('pagehide',stop);
 },{once:true});
}
import {encounter} from '../guests/room.mjs?v=say2';
export function studioEntry(place,session){
 if(place==='manar')return encounter('padre',session);
 if(place==='lif')return barberEntry(session);
 const {state,save,quiet}=session;
 if(place==='marsa'&&state.items.includes(item)){
  const box=document.createElement('div');
  button(box,'Use Zou’s windscreen',()=>{
   box.replaceChildren();add(box,'p','The wind drops. Two chair scrapes, then seventeen seconds of sea. Check beneath the tea tray.');
  });return box;
 }
 if(place!=='hafsia')return null;
 const box=document.createElement('div');
 const enter=button(box,'The Good Tone Studio · Zou',()=>{
  const volume=session.volume?.()||0;document.dispatchEvent(new Event('gf:journal-play'));quiet?.();
  const dialog=add(document.body,'dialog');dialog.className='zou-room';
  dialog.setAttribute('aria-label','The Good Tone Studio');
  dialog.onkeydown=e=>e.stopPropagation();
  const take=takes[Math.floor(Math.random()*takes.length)];
  chatter('zou',take.hello,volume);
  room(dialog);add(dialog,'h2','Zou · Film dialogue editor');
  const greeting=add(dialog,'p',take.hello);greeting.translate=false;
  speech(dialog.querySelector('header'),greeting);
  const work=add(dialog,'section');

  add(work,'blockquote','“Leave the door open. I can still hear the sea.”');
  add(work,'small','DX 01 · Synthetic dialogue · Q 8');
  const consolePanel=add(work,'div');
  editor(consolePanel,take);
  dialog.addEventListener('close',()=>{hush();consolePanel.dispatchEvent(new Event('close'));dialog.remove();enter.focus()},{once:true});
  consolePanel.addEventListener('repaired',()=>{
   if(award(state))save?.();
   consolePanel.dispatchEvent(new Event('close'));
   work.replaceChildren();
   add(work,'h3','✓ Clean take · Microphone windscreen');
   greeting.translate=true;greeting.textContent='Zou · Take this to La Marsa. Listen between the gusts, just before 00:17.';
   add(work,'small',save?'In your Tunis inventory.':'Free walk · Kept until you leave this map.');
   exit.focus();
  },{once:true});
  const exit=button(dialog,'Leave studio',()=>dialog.close());localExit(dialog,exit);
  dialog.showModal();
  brief('Clean up the film dialogue. Match the white line to the pink peak, then mirror its height in green. Use the preset buttons or sliders. Sound is optional.',()=>consolePanel.querySelector('button').focus());

 });
 return box;
}
