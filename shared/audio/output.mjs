// Final gain for locally generated audio, independent of individual mix levels.
const gains=new Map();
let enabled=true;
export function output(ctx){
 if(typeof window==='undefined')return ctx.destination;
 if(!gains.has(ctx)){
  const gain=ctx.createGain();gain.gain.value=enabled?1:0;
  gain.connect(ctx.destination);gains.set(ctx,gain);
  ctx.addEventListener('statechange',()=>{if(ctx.state==='closed')gains.delete(ctx)});
 }
 return gains.get(ctx);
}
export function existingContext(){
 for(const ctx of gains.keys()) if(ctx.state!=='closed') return ctx;
 return null;
}
export function audioGate(on){
 enabled=on;
 for(const [ctx,gain] of gains){
  if(ctx.state==='closed'){gains.delete(ctx);continue}
  gain.gain.setTargetAtTime(on?1:0,ctx.currentTime,.007);
 }
}
