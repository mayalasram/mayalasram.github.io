import {output} from '../../shared/audio/output.mjs';
import {levels} from './logic.mjs';

// Two original eight-bar loops. Schedule sixteenths against one audio clock.
// The low band has its own bus so the kick and bass never double up.
export function decks(){
 let ctx,timer,start,buses,step=0,offset=0;
 let origin=performance.now(),cueTime=0,bpm=116,cue=true;
 // A light headphone-style pulse previews the incoming tempo before launch.
 function setTempo(value){bpm=value}
 function launch(){cue=false}
 function beat(){return ctx?(ctx.currentTime-start)*2:offset+(performance.now()-origin)/500}
 function note(bus,hz,time,len,type,level,kick=false){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=type;osc.frequency.value=hz;
  if(kick)osc.frequency.exponentialRampToValueAtTime(43,time+.09);
  env.gain.setValueAtTime(.0001,time);
  env.gain.exponentialRampToValueAtTime(level,time+.006);
  env.gain.exponentialRampToValueAtTime(.0001,time+len);
  osc.connect(env).connect(bus);osc.start(time);osc.stop(time+len+.01);
 }
 function schedule(){
  if(cue){
   cueTime=Math.max(cueTime,ctx.currentTime);
   while(cueTime<ctx.currentTime+.13){
    note(output(ctx),1174,cueTime,.06,'sine',.045);
    cueTime+=60/bpm;
   }
  }
  step=Math.max(step,Math.ceil((ctx.currentTime-start)*8));
  while(start+step/8<ctx.currentTime+.13){
   const t=start+step/8,n=step%128;
   for(let k=0;k<2;k++){
    const lead=buses[k],low=buses[k+2];
    const root=[55,65.406,49,55][Math.floor(n/32)];
    if(n%4===0)note(low,146,t,.21,'sine',.22,true);
    if(n%8===(k?3:2))note(low,root*(k?2:1),t,.27,'triangle',.13);
    if(n%4===2)note(lead,3300+k*400,t,.043,'triangle',.024);
    if(n%16===(k?7:4)||n%16===12||n%16===0)
     note(lead,root*[4,6,8,12][(Math.floor(n/4)+k)%4],t,.32,k?'triangle':'sine',.09);
    if(n===0)note(lead,880,t,.4,'sine',.07);
   }
   step++;
  }
 }
 function mix(fader,swap){
  if(!ctx)return;
  Object.values(levels(fader,swap)).forEach((v,i)=>buses[i].gain.setTargetAtTime(v,ctx.currentTime,.018));
 }
 // Leave the new groove audible for a bar before fading it out.
 function finish(){
  if(!ctx)return;
  for(const bus of buses)bus.gain.setTargetAtTime(0,ctx.currentTime+2,.18);
  const active=ctx;
  setTimeout(()=>{if(ctx===active)stop()},3100);
 }
 function stop(){
  offset=beat();origin=performance.now();
  clearInterval(timer);ctx?.close();ctx=null;step=0;cueTime=0;
 }
 function play(fader,swap){
  if(ctx)return;
  try{
   const offset=beat();
   ctx=new AudioContext();start=ctx.currentTime-offset/2;
   buses=[0,0,0,0].map(()=>{const bus=ctx.createGain();bus.gain.value=0;bus.connect(output(ctx));return bus});
   mix(fader,swap);schedule();timer=setInterval(schedule,40);ctx.resume().catch(stop);
  }catch{stop()}
 }
 return {beat,mix,play,stop,setTempo,launch,finish};
}
