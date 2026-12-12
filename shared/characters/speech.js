// Native dialogs isolate gameplay input. Keep the local exit separate from Journal.
if(typeof document!=='undefined'&&!document.querySelector('link[data-speech]')){
 const css=document.createElement('link');
 css.rel='stylesheet';css.dataset.speech='';css.href=new URL('./speech.css?v=say2',import.meta.url).href;
 document.head.append(css);
}
export function localExit(dialog,back){
 dialog.dataset.conversation='';
 back.type='button';
 back.classList.add('speech-return');
 back.onclick=()=>dialog.close();
 if(dialog.classList.contains('zou-room')){
  dialog.prepend(back);
  back.autofocus=true;
 }
 dialog.addEventListener('keydown',event=>{
  event.stopPropagation();
  if(event.key==='Escape'){
   event.preventDefault();
   if(!event.repeat)dialog.close();
  }
 });
 dialog.addEventListener('cancel',event=>{
  event.preventDefault();event.stopPropagation();dialog.close();
 });
}
// Move the original live line, so translations, speech cues and updates stay in sync.
export function speech(scene,line){
 const frame=document.createElement('div');frame.className='speech-scene';
 scene.before(frame);line.classList.add('speech-line');
 frame.append(scene,line);
}
export function streetSpeech(scene,panel,close){
 const stage=scene.querySelector('.speech-stage');
 (stage||scene).append(panel);
 const back=document.createElement('button');
 back.type='button';back.className='speech-dismiss';back.textContent='×';
 back.setAttribute('aria-label',document.documentElement.lang==='fr'?'Fermer le dialogue':'Close dialogue');
 back.onclick=close;
 panel.append(back);
 panel.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close()}
 });
 stage?.scrollIntoView({block:'nearest'});
}
