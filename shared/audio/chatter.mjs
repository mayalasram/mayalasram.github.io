import {output as gfOutput} from './output.mjs';
// Short voiced syllables, with tiny rests for punctuation. No speech service.
export function phrase(actor,line){
 let seed=3;
 for(const c of actor||'npc')seed=(seed*31+c.codePointAt(0))>>>0;
 const base=164+seed%135,notes=[];
 let t=0;
 for(const c of Array.from(String(line)).slice(0,72)){
  if(/[.,!?…]/.test(c))t+=.105;
  else if(/\s/.test(c))t+=.025;
  else{
   notes.push({t,hz:base*(1+(c.codePointAt(0)+seed)%9/20),type:seed%2?'triangle':'sine'});
   t+=.065+(c.codePointAt(0)%3)*.009;
  }
  if(t>=1.55)break;
 }
 return notes;
}
let ctx,group;
export function hush(){
 group?.disconnect();group=null;
}
export function chatter(actor,line,volume){
 hush();
 if(!volume||typeof AudioContext==='undefined'||document.hidden)return;
 try{
  ctx??=new AudioContext();
  ctx.resume().catch(()=>{});
  group=ctx.createGain();group.gain.value=.068*Math.min(1,volume);group.connect(gfOutput(ctx));
  for(const note of phrase(actor,line)){
   const start=ctx.currentTime+.012+note.t;
   const osc=ctx.createOscillator(),env=ctx.createGain();
   osc.type=note.type;osc.frequency.setValueAtTime(note.hz,start);
   osc.frequency.exponentialRampToValueAtTime(note.hz*.84,start+.06);
   env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(1,start+.007);
   env.gain.linearRampToValueAtTime(0,start+.059);
   osc.connect(env).connect(group);osc.start(start);osc.stop(start+.061);
  }
 }catch{hush()}
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 document.addEventListener('gf:exit-open',hush);
 window.addEventListener('pagehide',()=>{hush();ctx?.close();ctx=null});
 window.addEventListener('girvinia-sound',e=>{if(!e.detail.on)hush()});
 document.addEventListener('gf:talk',e=>chatter(e.detail.actor,e.detail.line,e.detail.volume));
}
