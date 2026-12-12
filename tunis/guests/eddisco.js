import {speech,localExit} from '../../shared/characters/speech.js?v=say2';
import {cuts,press,prize,shop} from './pressing.js';
import {drawPose} from '../../shared/characters/sprites.js?v=crate1';
import {output} from '../../shared/audio/output.mjs';
import {chatter,hush} from '../../shared/audio/chatter.mjs';
const tr=(en,fr)=>document.documentElement.lang==='fr'?fr:en;
const random=n=>Math.floor(Math.random()*n);
export function hosts(g,t,bike=false,speaker=0){
 for(const [i,id] of (bike?['guediri']:['ryder','jack']).entries()){
  const x=bike?207:180+i*86,y=53+Math.round(2*Math.sin(t/240+i));
  drawPose(g,'npc:'+id,i===speaker?'talk':'idle',Math.floor(t/180)%4,x,y,3);
  if(bike){
   const a=Math.sin(t/160)*12,b=Math.cos(t/160)*12;
   g.strokeStyle='#ffcc63';g.lineWidth=2;
   for(const u of [232,290]){
    g.beginPath();g.arc(u,109,15,0,7);g.moveTo(u,109);g.lineTo(u+a,109+b);g.stroke();
   }
   g.beginPath();for(const [x,y] of [[232,109],[249,89],[278,89],[260,109],[232,109],[260,109],[245,82],[252,82],[245,82],[238,82]])g.lineTo(x,y);g.moveTo(290,109);g.lineTo(272,78);g.lineTo(282,78);g.stroke();
  }
 }
}
export function crate(session){
 const launch=document.createElement('button'),items=session.state.items;
 const label=()=>launch.textContent='🔓 Ryder + Lil’ Jack'+(items.includes(prize)?' ✓':'');
 label();launch.onclick=()=>open(session,label);return launch;
}
function open(session,label){
 const d=document.createElement('dialog');document.body.append(d);d.className='zou-room duet';d.translate=false;
 d.setAttribute('aria-label','Eddisco · Secret Vibes');d.onkeydown=e=>e.stopPropagation();
 function add(parent,tag,text=''){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 function button(parent,text,fn){const b=add(parent,'button',text);b.onclick=fn;return b}
 const brief=cuts[random(4)],spot=random(3),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let speaker=0,bike=false,frame,ctx,on=session.volume?.()>0;
 session.quiet?.();document.dispatchEvent(new Event('gf:journal-play'));
 add(d,'small','EDDISCO   /   SECRET VIBES');
 const canvas=add(d,'canvas');canvas.width=480;canvas.height=144;canvas.style.width='100%';
 const g=canvas.getContext('2d'),line=add(d,'p'),work=add(d,'div');line.setAttribute('aria-live','polite');
 speech(canvas,line);
 function draw(t){shop(g,true);hosts(g,still?0:t,bike,speaker);if(!still)frame=requestAnimationFrame(draw)}
 function stop(){hush();ctx?.close();ctx=null}
 function speak(i,text){stop();speaker=i;line.parentElement.style.setProperty('--speaker',bike?'48%':i?'60%':'41%');line.textContent=text;if(on)chatter('edd'+i,text,.48);if(still)draw(0)}
 function toggle(){on=!on;d.dataset.playing=String(on);if(!on)stop();else chatter('edd',line.textContent,.48)}
 d.dataset.playing=String(on);d.addEventListener('duet-toggle',toggle);
 function preview(c){
  stop();if(!on||!window.AudioContext)return;
  ctx=new AudioContext();ctx.resume();
  const beat=60/c.bpm;
  function hit(time,hz,duration,kick){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.frequency.setValueAtTime(hz,time);if(kick)osc.frequency.exponentialRampToValueAtTime(47,time+.09);
   gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(kick ? .18 : .07,time+.005);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
   osc.connect(gain).connect(output(ctx));osc.start(time);osc.stop(time+duration);
  }
  const start=ctx.currentTime+.04;
  for(let i=0;i<8;i++){
   const time=start+i*beat;hit(time,155,.28,true);hit(time+beat/2,[110,147,165,98][i%4],.18,false);
   if(i%4<c.bells)hit(time+beat*.25,880,.16,false);
  }
 }
 function hunt(){
  work.replaceChildren();speaker=1;
  const places=[tr('Alley','Ruelle'),tr('Passage','Passage'),tr('Square','Place')];
  const clues=[tr('Between two walls.','Entre deux murs.'),tr('Under a roof, open at both ends.','Sous un toit, ouvert des deux côtés.'),tr('Open sky on every side.','Le ciel de tous les côtés.')];
  const hint='Lil’ Jack · '+tr('Find Guediri on his bike. ','Cherche Guediri à vélo. ')+clues[spot];
  speak(1,hint);
  places.forEach((p,i)=>button(work,p,e=>{
   if(i!==spot){e.target.disabled=true;speak(1,tr('Only footsteps. ','Rien que des pas. ')+hint);return}
   bike=true;work.replaceChildren();speak(0,'Guediri · '+tr('My bell is the hook. Count it! ','Ma sonnette, c’est le refrain. Compte ! ')+brief.bpm+' BPM / '+brief.bells+tr(' rings per bar.',' coups par mesure.'));
   button(work,tr('Back to the crates','Retour aux bacs'),dig);
  }));
 }
 function dig(){
  bike=false;work.replaceChildren();
  const clue=brief.bpm+' BPM · '+brief.bells+tr(' rings per bar',' coups par mesure');
  add(work,'strong',clue);add(work,'small',tr('Original game loops · two bars','Boucles originales du jeu · deux mesures'));
  speak(0,'Ryder · '+tr('Which one matches both clues?','Quel disque correspond aux deux indices ?'));
  const start=random(4);
  for(let i=0;i<4;i++){
   const c=cuts[(start+i)%4],row=add(work,'div');
   button(row,'▶ '+String.fromCharCode(65+i)+' · '+c.bpm+' BPM  '+ '♪ '.repeat(c.bells),()=>preview(c)).style.borderColor=c.color;
   button(row,tr('Pick','Choisir'),()=>{
    if(!press(session.state.items,brief,c)){speak(1,'Lil’ Jack · '+(brief.bpm!==c.bpm?tr('Check the tempo.','Vérifie le tempo.'):tr('Count the bells.','Compte les coups.')));return}
    session.save?.();label();work.replaceChildren();
    speak(0,'Ryder · '+tr('That’s our opener! Keep this pressing.','On ouvre avec ça ! Garde ce vinyle.'));
    add(work,'h3','◉ Hamdi Ryder · Brique Beats Session 10');
    add(work,'p',session.save?tr('Virtual vinyl · Tunis inventory','Vinyle virtuel · Inventaire de Tunis'):tr('Practice only. Play Love Tunis to keep it.','Entraînement. Joue à Love Tunis pour le garder.'));
    link('SoundCloud ↗','https://soundcloud.com/hamdiryder/brique-beats-session-10-hamdi-ryder');
   });
  }
 }
 function link(name,url){const a=add(work,'a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.onclick=stop}
 speak(0,'Ryder · '+tr('Ahla! We need a banger for the next Secret Vibes.','Ahla ! Il nous faut une pépite pour la prochaine Secret Vibes.'));
 const welcome=tr('Lil’ Jack · Welcome to Eddisco! Find the cyclist, then match his tempo and bell pattern.','Lil’ Jack · Bienvenue chez Eddisco ! Retrouve le cycliste, puis cherche son tempo et son motif de sonnette.');
 const advance=button(work,tr('Next →','Suivant →'),()=>{speak(1,welcome);advance.textContent='OK';advance.onclick=hunt});
 add(work,'br');link('Google Maps ↗ ','https://maps.app.goo.gl/LXy4uDfCyLvCAgyx8');
 link('Discogs ↗ ','https://www.discogs.com/fr/seller/Eddisco-Tunis/profile');
 link('SoundCloud ↗','https://soundcloud.com/hamdiryder');
 localExit(d,button(d,tr('× Back to game','× Retour au jeu'),()=>d.close()));
 const hide=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',stop);
 d.onclose=()=>{stop();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',stop);d.remove()};
 d.showModal();draw(0);
}
