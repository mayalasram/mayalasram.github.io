import {output as gfOutput} from '../audio/output.mjs';
// Standalone walks only. One stereo loop at a time, generated locally.
export function texture(kind,inside){
 if(inside)return 'cups';
 if(['port','water','bridge'].includes(kind))return 'waves';
 if(['hill','field','pine','orchard','park'].includes(kind))return 'garden';
 if(['rail','blocks','avenue','club'].includes(kind))return 'traffic';
 return 'courtyard';
}
export function composeWalk(buffer,city,id,mode){
 const sr=buffer.sampleRate,base=city==='tunis'?330:247;
 let seed=[...city,...id].reduce((s,c)=>Math.imul(s,31)+c.charCodeAt(0),73);
 const tau=2*Math.PI;
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch);
  let low=0,slow=0;
  for(let i=0;i<data.length;i++){
   const t=i/sr;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;
   low+=.09*(noise-low);slow+=.008*(noise-slow);
   const envelope=.5+.45*Math.sin(tau*t/4+ch*.65);
   const phase=(t+ch*2)%4;
   let v=slow*.45;
   if(mode==='harbour'||mode==='orchard'){
    const k=(phase+ch*.04)%1;
    v+=mode==='harbour'?low*.38*envelope+.048*Math.sin(tau*99*t)*Math.sin(Math.PI*phase/4)**16:
     low*.12+.018*Math.sin(tau*3600*k)*Math.sin(tau*14*k)**8*Math.sin(Math.PI*k)**4;
   }
   if(mode==='waves')v+=(low*(city==='tunis'?.42:.28)+slow*.8)*envelope;
   if(mode==='traffic')v+=envelope*(slow+.024*Math.sin(tau*((city==='tunis'?68:58)*t+6*Math.sin(tau*t/8))));
   if(mode==='garden'){
    const p=phase%0.37;
    if(phase<.74)v+=.027*Math.sin(tau*(base*5*p+700*p*p))*Math.sin(Math.PI*p/.37)**4;
   }
   if(mode==='cups'||mode==='courtyard'){
    const p=phase%2;
    const f=mode==='cups'?base*4:base;
    v+=.045*Math.sin(tau*f*p)*Math.exp(-p*(mode==='cups'?14:5))*Math.min(1,p*110);
    v+=low*(mode==='cups'?.08:.04);
   }
   data[i]=v*Math.min(1,i/(sr*.03),(data.length-i-1)/(sr*.03));
  }
 }
}
export function soundControl(host,city){
 const button=document.createElement('button'),volume=document.querySelector('#gf-volume');
 button.dataset.streetAudio='';host.append(button);
 let ctx,source,gain,enabled=false,mode,id,revision=0;
 function label(){
  button.textContent='Street sound · '+(enabled?'on':'off');
  button.setAttribute('aria-pressed',String(enabled));
 }
 function stop(){
  revision++;
  if(source){source.stop();source.disconnect();source=null}
 }
 function mute(){enabled=false;stop();label();ctx?.suspend().catch(()=>{})}
 async function play(){
  stop();if(!enabled||document.hidden)return;
  const token=revision;
  try{
   if(!ctx){
    ctx=new AudioContext();gain=ctx.createGain();gain.connect(gfOutput(ctx));
   }
   await ctx.resume();
   if(token!==revision||!enabled||document.hidden)return;
   gain.gain.value=Number(volume.value)/100;
   const buffer=ctx.createBuffer(2,8*22050,22050);
   composeWalk(buffer,city,id,mode);
   source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start();label();
  }catch{mute();button.textContent='Sound unavailable · retry'}
 }
 function adjust(){if(gain)gain.gain.setTargetAtTime(Number(volume.value)/100,ctx.currentTime,.02)}
 function hide(){if(document.hidden)mute()}
 const journal=document.querySelector('#gf-ambient');
 journal.addEventListener('click',mute);
 button.onclick=()=>{
  if(enabled)return mute();
  document.dispatchEvent(new Event('gf:journal-play'));
  enabled=true;play();
 };
 label();volume.addEventListener('input',adjust);
 window.addEventListener('pagehide',mute);document.addEventListener('visibilitychange',hide);
 return {
  mute,
  volume:()=>enabled?Number(volume.value)/100:0,
  change(place,inside){id=place.id;mode=inside&&place.kind!=='cafe'?'courtyard':!inside&&id==='ajim'?'harbour':!inside&&id==='mellita'?'orchard':texture(place.kind,inside);play()},
  dispose(){
   mute();ctx?.close();journal.removeEventListener('click',mute);volume.removeEventListener('input',adjust);
   window.removeEventListener('pagehide',mute);document.removeEventListener('visibilitychange',hide);
  }
 };
}
