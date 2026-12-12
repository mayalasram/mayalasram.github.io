import {recovery} from './recovery.mjs';
const journal=new URL('../../journal.html',import.meta.url).href;
const embedded=window.parent!==window&&location.hash==='#gf';
const host=embedded?parent:window;
const page=host.document,root=page.documentElement;
const bar=document.createElement('nav');
bar.className='gf-travel';bar.setAttribute('aria-label','Arcade');
const maze=document.querySelector('.maze-bar');
const home=maze||document.body;
if(embedded)document.querySelector('.back')?.classList.add('back-worlds');
const stage=document.getElementById('stage');
let game,leaving=false;
const label=(en,fr)=>document.documentElement.lang==='fr'?fr:en;
function button(node,en,fr,action){
 const b=document.createElement('button');
 b.type='button';b.translate=false;b.textContent=label(en,fr);b.onclick=action;
 b.dataset.en=en;b.dataset.fr=fr;node.append(b);return b;
}
function mount(){
 const dialogs=[...document.querySelectorAll('dialog[open]:not(.gf-exit)')];
 const destination=dialogs.at(-1)||home;
 // In integrated play the inner world owns the controls.
 bar.hidden=!!stage?.open;
 if(!bar.hidden&&bar.parentNode!==destination)destination.prepend(bar);
}
mount();
new MutationObserver(mount).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./travel.css?v=flow1',import.meta.url);document.head.append(style);
function size(){
 const mode=root.dataset.gfSize;
 const full=!!page.fullscreenElement||mode==='full';
 const medium=mode==='medium';
 for(const b of bar.children)if(!b.classList.contains('gf-mix'))b.textContent=document.documentElement.lang==='fr'?b.dataset.fr:b.dataset.en;
 expand.textContent=full?label('Window','Fenêtre'):label('Full screen','Plein écran');
 compact.setAttribute('aria-pressed',String(medium));
 expand.setAttribute('aria-pressed',String(full));
 document.documentElement.dataset.gfSize=mode||'';
}
async function resize(next){
 const current=root.dataset.gfSize;
 if(page.fullscreenElement)await page.exitFullscreen().catch(()=>{});
 root.dataset.gfSize=current===next?'':next;
 if(next==='full'&&current!==next){
  try{await root.requestFullscreen()}catch{/* CSS expansion remains available */}
 }
 size();
}
button(bar,'← Journal','← Journal',()=>ask());
const compact=button(bar,'Medium','Moyen',()=>resize('medium'));
const expand=button(bar,'Full screen','Plein écran',()=>resize('full'));
page.addEventListener('fullscreenchange',sync);
function sync(){if(!page.fullscreenElement&&root.dataset.gfSize==='full')root.dataset.gfSize='';size()}
window.addEventListener('pagehide',()=>{if(embedded)page.removeEventListener('fullscreenchange',sync)});
document.addEventListener('gf-language',size);size();

export function bindCampaign(next){
 game=next;
 if(game.maze)return;
 // Offer a manual recovery only for a different, unsaved checkpoint.
 try{
  if(game.session?.guest||game.demo||(embedded&&!game.session?.exitKey))return;
  const saved=game.current(),record=store().read();
  if(record&&record.snapshot!==saved&&record.base===saved){
   const restore=button(bar,'Recover','Récupérer',()=>{
    if(!confirm(label('Restore the last exit backup and reload this game?','Restaurer la copie de sortie et recharger le jeu ?')))return;
    try{
     if(game.current()!==saved)throw Error();
     game.commit(record.snapshot);leaving=true;location.reload();
    }catch{alert(label('Save changed or unavailable.','Sauvegarde modifiée ou indisponible.'))}
   });
   restore.title=new Date(record.at).toLocaleString();
  }
 }catch{/* Storage may be unavailable. The exit panel reports failures. */}
}
function store(){return recovery(localStorage,game.session?.exitKey||game.key)}
function protect(){
 if(leaving||!game)return;
 const snapshot=game.snapshot();
 if(!snapshot)return;
 if(game.session?.guest){game.session.safety=snapshot;return}
 if(embedded&&!game.session?.exitKey)throw Error('Unknown scope');
 store().write(snapshot,game.current());
}
function background(){try{protect()}catch{/* No blocking prompts during browser shutdown. */}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
window.addEventListener('pagehide',background);
document.addEventListener('gf:protect',background);
function ask(){
 if(document.querySelector('.gf-exit'))return;
 document.dispatchEvent(new Event('gf:exit-open'));
 const d=document.createElement('dialog');d.className='gf-exit';d.translate=false;
 const h=document.createElement('h2');h.id='gf-exit-title';h.textContent=label('Quit to the Journal?','Quitter vers le Journal ?');
 d.setAttribute('aria-labelledby',h.id);
 const note=document.createElement('p');note.setAttribute('role','status');
 d.append(h,note);
 const mix=button(d,'Sound','Son',()=>{sound.click();mix.textContent=sound.textContent});
 mix.textContent=sound.textContent;mix.className='gf-exit-audio';
 const guest=game?.session?.guest||host.gfSession?.guest||window.gfGuestActive?.();
 const active=!!game?.snapshot();
 const exit=()=>{
  leaving=true;
  if(page.fullscreenElement)page.exitFullscreen().catch(()=>{});
  if(maze){leaving=false;d.close();root.dataset.gfSize='';size();location.hash='title';return}
  host.location.assign(journal);
 };
 let safe=true;
 try{protect()}catch{safe=false}
 note.textContent=guest?label('Guests are temporary. Leaving clears this session.','Session invitée temporaire. Quitter efface cette session.'):
 active&&maze&&safe?label('Backup ready. Save this round before leaving?','Copie prête. Enregistrer cette manche avant de quitter ?'):
 active?safe?label('Backup ready. Save your campaign before leaving?','Copie de secours prête. Enregistrer ta partie avant de quitter ?'):
 label('Backup failed. Stay or try saving.','Échec de la copie. Reste ou essaie d’enregistrer.'):
 maze?label('Your round stays paused on this page.','La manche reste en pause sur cette page.'):
 label('Only saved progress is kept.','Seule la progression enregistrée sera conservée.');
 button(d,'Keep playing','Continuer',()=>d.close()).autofocus=true;
 if(active&&!guest)button(d,'Save & quit','Enregistrer et quitter',()=>{
  try{game.commit(game.snapshot());exit()}
  catch{note.textContent=label('Save failed. Stay here and check storage.','Échec de sauvegarde. Vérifie le stockage avant de quitter.')}
 });
 button(d,active&&!guest?'Quit without saving':'Quit',active&&!guest?'Quitter sans enregistrer':'Quitter',exit);
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.onclose=()=>{d.remove();if(!maze||location.hash!=='#title')bar.firstChild.focus({preventScroll:true})};
 document.body.append(d);d.showModal();
}
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');
 if(a&&new URL(a.href).pathname===new URL(journal).pathname&&!a.classList.contains('back-worlds')&&!(embedded&&a.matches('.back'))){
  e.preventDefault();e.stopImmediatePropagation();ask();
 }
},true);
document.addEventListener('gf:exit-request',ask);

// Keep one reachable control even when the active game opens a modal.
import {audioGate} from '../audio/output.mjs';
let allowed=true;
const sound=button(bar,'Sound','Son',()=>{
 const native=source();
 if(native?.closest('.zou-room')){
  if(native.paused){gate(true);native.closest('section').querySelector('button').click()}
  else native.pause();
  renderAudio();return;
 }
 if(native&&!native.disabled){
  if(native.matches('[data-game-sound-toggle]'))native.dispatchEvent(new Event('game-sound-toggle'));
  else native.click();
  allowed=native.getAttribute('aria-pressed')==='true';
 }else allowed=!allowed;
 gate(allowed);
});
sound.className='gf-mix';
function source(){
 return document.querySelector('.zou-room[open] audio')||document.querySelector('.walk-top [aria-pressed]')||document.querySelector('[data-game-sound-toggle]:not([hidden]),#maze-sound,.walk-top [aria-pressed],#journalToggle,#gf-ambient');
}
function gate(on){
 allowed=on;audioGate(on);
 for(const node of document.querySelectorAll('audio,video'))node.muted=!on;
 if(!on)document.dispatchEvent(new Event('gf:journal-play'));
 renderAudio();
}
function renderAudio(){
 const target=source();
 const on=allowed&&(target?.tagName==='AUDIO'?!target.paused:target?target.getAttribute('aria-pressed')==='true':true);
 const text=on?label('Sound on','Son activé'):label('Sound off','Son coupé');
 const mix=document.querySelector('.gf-exit-audio');if(mix&&mix.textContent!==text)mix.textContent=text;
 if(sound.textContent!==text)sound.textContent=text;
 if(sound.getAttribute('aria-pressed')!==String(on))sound.setAttribute('aria-pressed',String(on));
}
document.addEventListener('gf-language',renderAudio);
document.addEventListener('play',()=>gate(true),true);
document.addEventListener('pause',renderAudio,true);
document.addEventListener('gf:audio-enable',()=>gate(true));
window.addEventListener('girvinia-sound',e=>gate(e.detail.on));
new MutationObserver(changes=>{
 const native=source();
 if(changes.some(c=>c.target===native)&&native?.getAttribute('aria-pressed')==='true'&&!allowed)gate(true);
 renderAudio();
}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['aria-pressed','hidden','open']});
renderAudio();
