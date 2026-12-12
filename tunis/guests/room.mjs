import {speech,localExit} from '../../shared/characters/speech.js?v=say2';
import {artistCard} from './artist.mjs';
import {scene} from './art.mjs?v=duet2';
import {award,rewards,furniture,rotate,fit,onOne} from './logic.mjs';
import {decks} from './decks.mjs?v=duet2';
import {chatter,hush} from '../../shared/audio/chatter.mjs';

const tr=(en,fr)=>document.documentElement.lang==='fr'?fr:en;
const names={padre:'El Padre Del Pluma',gigi:'Gigi'};
function add(root,tag,text=''){
 const el=document.createElement(tag);el.textContent=text;root.append(el);return el;
}
function button(parent,text,fn){
 const el=add(parent,'button',text);el.type='button';el.onclick=fn;return el;
}
export function encounter(id,session){
 const items=session.state.items;
 const launch=document.createElement('button');launch.type='button';launch.translate=false;
 const label=()=>launch.textContent='🔓 '+names[id]+(items.includes(rewards[id])?' ✓':'');
 label();launch.onclick=()=>open(id,session,label);
 return launch;
}
function open(id,session,label){
 const shop=id==='gigi',d=add(document.body,'dialog'),music=decks();
 d.className='zou-room duet';d.translate=false;d.setAttribute('aria-label',names[id]);
 d.onkeydown=e=>e.stopPropagation();
 let pose='talk',frame,update=()=>{},started=false,playing=false,finished=false;
 const audio=session.volume?.()>0&&document.querySelector('.gf-mix')?.getAttribute('aria-pressed')==='true';
 document.dispatchEvent(new Event('gf:journal-play'));session.quiet?.();
 add(d,'small',shop?'TEZDAYIN / COTÉ BAMBOO':'TUNIS / EL MANAR');
 add(d,'h2',names[id]);
 const canvas=add(d,'canvas'),paint=scene(canvas,id);
 canvas.setAttribute('aria-label',names[id]);
 const line=add(d,'p',shop?tr('Ahla! I’m Gigi. Can we fit all four pieces and still wheel a chair through the shop?','Ahla ! Moi, c’est Gigi. On peut installer les quatre meubles et laisser passer un fauteuil ?'):tr('Ahla bik! Two records, one dance floor. Let’s change the track without losing the dancers.','Ahla bik ! Deux disques, une piste. On change de morceau sans perdre les danseurs.'));
 speech(canvas,line);
 const artist=shop?null:artistCard(d,()=>{hush();music.stop();if(!playing)audioChange();hush()});
 const work=add(d,'div');
 const goal=shop?tr('Rotate the piece, then tap its top-left corner on the plan. Keep the striped aisle clear.','Tourne le meuble puis touche son coin supérieur gauche sur le plan. Garde le passage rayé libre.'):tr('Match B to A, start on beat one, blend halfway, swap the bass on the next phrase and fade to B.','Cale B sur A, lance sur le premier temps, mélange à mi-course, échange les basses à la phrase suivante puis passe sur B.');
 add(work,'p',goal);
 button(work,'OK',()=>{
  artist?.stop();if(artist)artist.card.hidden=true;
  hush();work.replaceChildren();line.textContent='';started=true;
  const help=add(d,'details');add(help,'summary',tr('How to play','Comment jouer'));add(help,'p',goal);
  if(shop){pose='push';arrange(work,win)}
  else{pose='dance';update=mix(work,music,win);if(playing)music.play(0,false)}
 });
 localExit(d,button(d,tr('× Back to game','× Retour au jeu'),()=>d.close()));
 function audioChange(){
  artist?.stop();
  playing=!playing;d.setAttribute('data-playing',String(playing));
  if(!playing){music.stop();hush()}
  else if(!started)chatter(id,line.textContent,.6);
  else if(!shop&&!finished)music.play(Number(work.querySelector('input[data-blend]')?.value||0),work.dataset.swap==='yes');
 }
 d.dataset.playing='false';d.addEventListener('duet-toggle',audioChange);
 if(audio)audioChange();
 function win(){
  finished=true;if(artist)artist.card.hidden=false;pose='win';update=()=>{};work.replaceChildren();
  if(award(session.state.items,id))session.save?.();
  label();
  add(work,'h3',shop?tr('✓ Room to move · Bamboo swatch','✓ Passage libre · Échantillon de bambou'):tr('✓ Clean transition · El Manar vinyl','✓ Transition réussie · Vinyle d’El Manar'));
  const clue=shop?tr('Gigi: Hear that hollow knock? Look beneath the woven seat.','Gigi : Tu entends ce son creux ? Regarde sous le siège tressé.'):tr('El Padre: Listen between tracks. That missing voice starts in the silence.','El Padre : Écoute entre les morceaux. Cette voix disparue commence dans le silence.');
  line.textContent=clue;
  if(playing&&shop)chatter(id,clue,.55);
  if(!session.save)add(work,'small',tr('Practice · no permanent save','Entraînement · sans sauvegarde permanente'));
  button(work,tr('Play again','Rejouer'),()=>{d.close();setTimeout(()=>open(id,session,label),0)});
 }
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let last=-100;
 function tick(t){
  if(t-last>=48){paint(still?0:t,pose);update();last=t}
  frame=requestAnimationFrame(tick);
 }
 function silence(){artist?.stop();if(playing)audioChange()}
 function hide(){if(document.hidden)silence()}
 document.addEventListener('visibilitychange',hide);
 document.addEventListener('gf:exit-open',silence);
 window.addEventListener('pagehide',silence);
 d.onclose=()=>{
  cancelAnimationFrame(frame);music.stop();hush();d.remove();
  document.removeEventListener('visibilitychange',hide);
  document.removeEventListener('gf:exit-open',silence);
  window.removeEventListener('pagehide',silence);
 };
 d.showModal();frame=requestAnimationFrame(tick);
}

function arrange(root,win){
 const titles=tr(['Corner sofa','Bench','Shelf','Table'],['Canapé d’angle','Banc','Étagère','Table']);
 const colors=['#ff93bc','#e5b05f','#32c96a','#78badf'];
 const moves=[],preview=add(root,'div'),grid=add(root,'div'),message=add(root,'p');
 message.setAttribute('role','status');
 grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);max-width:300px;margin:auto';
 let shape;
 const cells=Array.from({length:16},(_,i)=>{
  const aisle=i%4===3;
  const b=button(grid,aisle?'↕':'·',()=>{
   const indexes=fit(shape,i,moves.flat());
   if(!indexes){message.textContent=tr('No room here. Rotate or try another corner.','Pas assez de place. Tourne ou essaie un autre coin.');return}
   moves.push(indexes);
   if(moves.length===4){
    show();win();
    const result=add(root,'details');
    add(result,'summary',tr('See the finished floor plan','Voir le plan terminé'));
    cells.forEach(b=>b.disabled=true);result.append(grid);
   }else show();
  });
  b.disabled=aisle;b.style.cssText='min-width:0;width:auto;padding:2px;margin:2px;color:#fff;min-height:44px';
  if(aisle)b.style.background='repeating-linear-gradient(45deg,#303547 0 6px,#5f5642 6px 12px)';
  return b;
 });
 function draw(){
  const n=moves.length;
  preview.replaceChildren();preview.style.cssText='display:flex;align-items:center;gap:12px;justify-content:center';
  add(preview,'strong',(n+1)+'/4 · '+titles[n]).style.color=colors[n];
  const icon=add(preview,'div');icon.style.cssText='display:grid;grid-template-columns:repeat(3,16px);gap:2px';
  for(let i=0;i<9;i++)add(icon,'span').style.cssText='height:16px;background:'+(shape.some(([x,y])=>x+3*y===i)?colors[n]:'#333949');
  icon.setAttribute('role','img');icon.setAttribute('aria-label',shape.map(([x,y])=>[x+1,y+1].join(',')).join(' / '));
 }
 function show(){
  shape=furniture[moves.length];message.textContent='';undo.disabled=!moves.length;
  cells.forEach((b,i)=>{
   const n=moves.findIndex(m=>m.includes(i));
   b.setAttribute('aria-label',String.fromCharCode(65+i%4)+(1+Math.floor(i/4))+' '+(b.disabled?tr('Aisle','Passage'):titles[n]||tr('Free','Libre')));
   if(b.disabled)return;
   b.textContent=n<0?'·':String(n+1);b.style.background=colors[n]||'#303547';b.style.color=n<0?'white':'#171821';
  });
  if(shape)draw();
 }
 button(root,tr('↻ Rotate','↻ Tourner'),()=>{shape=rotate(shape);draw()});
 const undo=button(root,tr('Undo','Annuler'),()=>{moves.pop();show()});
 button(root,tr('Reset','Recommencer'),()=>{moves.length=0;show()});
 show();
}

function mix(root,music,win){
 let phase=0,queued=false,launchBeat=-1;
 const meter=add(root,'div'),progress=add(root,'progress'),hint=add(root,'p');
 progress.max=32;progress.style.cssText='width:100%;accent-color:#00ff68';
 hint.setAttribute('role','status');
 function slider(min,max,value,label){
  const b=add(root,'input');b.type='range';b.min=min;b.max=max;b.value=value;b.setAttribute('aria-label',label);return b;
 }
 const tempo=slider(112,128,116,'B · BPM'),blend=slider(0,100,0,tr('Crossfader','Fondu A / B'));
 tempo.oninput=()=>music.setTempo(+tempo.value);
 blend.dataset.blend='';blend.hidden=true;
 const action=button(root,'',()=>{
  if(phase===0){
   if(+tempo.value!==120){hint.textContent=tr('Match both numbers first.','Commence par égaliser les deux valeurs.');return}
   phase=1;tempo.disabled=true;
  }else if(phase===1||phase===3){
   if(canHit())hit();else{hint.textContent=tr('Wait for the green ONE or queue it.','Attends le UN vert ou programme-le.');return}
  }
  guide();
 });
 const assist=button(root,tr('Queue next ONE','Programmer le prochain UN'),()=>{queued=true;guide()});
 function canHit(){return onOne(music.beat())&&(phase===1||music.beat()-launchBeat>30)}
 function hit(){
  queued=false;
  if(phase===1){music.launch();launchBeat=music.beat();phase=2;blend.hidden=false;blend.value=5;music.mix(5,false);blend.focus()}
  else{phase=4;root.dataset.swap='yes';music.mix(50,true);blend.focus()}
  guide();
 }
 function guide(){
  hint.textContent=queued?tr('Queued · watch the next phrase.','Programmé · observe la prochaine phrase.'):tr(
   ['Match B’s high clicks to A’s kick at 120 BPM.','Launch B on ONE with its bass cut.','Move the crossfader to 50%.','Swap the low end on the next ONE.','Bring B to 100% to finish.'],
   ['Cale les clics aigus de B sur la grosse caisse de A à 120 BPM.','Lance B sans basses sur le UN.','Amène le fondu à 50 %.','Échange les basses au prochain UN.','Monte B à 100 % pour finir.'])[phase];
  action.hidden=queued||phase===2||phase===4;
  action.textContent=phase===0?tr('Check BPM','Vérifier le tempo'):phase===1?tr('Launch B','Lancer B'):tr('Swap bass','Échanger les basses');
  assist.hidden=queued||![1,3].includes(phase);
 }
 blend.oninput=()=>{
  if(phase<=3)blend.value=Math.min(50,+blend.value);
  else blend.value=Math.max(50,+blend.value);
  music.mix(+blend.value,phase===4);
  if(phase===2&&+blend.value===50){phase=3;guide()}
  if(phase===3&&+blend.value<50){phase=2;queued=false;guide()}
  if(phase===4&&+blend.value===100){music.finish();win()}
 };
 guide();
 return ()=>{
  const beat=music.beat(),one=onOne(beat);
  if(queued&&canHit()&&!document.querySelector('.gf-guide[open],.gf-exit[open]'))hit();
  const text='A 120 · B '+tempo.value+' BPM / '+(one?tr('ONE','UN'):(1+Math.floor(beat/4)%8)+' / 8 · '+(1+Math.floor(beat)%4))+' · '+blend.value+'%';
  if(meter.textContent!==text)meter.textContent=text;
  meter.style.color=one?'#00ff68':'#ff94c4';progress.value=beat%32;
 };
}
