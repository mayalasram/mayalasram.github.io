import {JournalAudio} from './lab/journal.mjs?v=flow1';
const track=new JournalAudio();
const button=document.getElementById('gf-ambient');
const volume=document.getElementById('gf-volume');
const stage=document.getElementById('arcade-stage');
function render(){
 button.textContent='Journal ambient · '+(track.enabled?'on':'off');
 button.setAttribute('aria-pressed',String(track.enabled));
 button.disabled=stage?.dataset.state==='playing';
}
function stop(){
 track.enabled=false;
 track.sync();
 render();
}
volume.oninput=()=>track.setVolume(+volume.value/100);
button.onclick=async()=>{
 if(stage?.dataset.state==='playing')return;
 track.enabled=!track.enabled;
 try{await track.sync();render()}catch{stop();button.textContent='Audio unavailable · retry'}
};
if(stage)new MutationObserver(render).observe(stage,{attributes:true,attributeFilter:['data-state']});
document.addEventListener('gf:journal-play',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
