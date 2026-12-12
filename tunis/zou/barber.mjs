import {speech,localExit} from '../../shared/characters/speech.js?v=say2';
import {drawPose} from '../../shared/characters/sprites.js?v=flow1';
import {chatter,hush} from '../../shared/audio/chatter.mjs?v=flow1';
export function barberEntry(session){
 const launch=document.createElement('button');
 launch.type='button';launch.textContent='Barberianera · Psypo';
 launch.onclick=()=>{
  const room=document.createElement('dialog');room.className='zou-room';
  room.setAttribute('aria-label','Barberianera');
  function add(tag,text){const el=document.createElement(tag);el.textContent=text;room.append(el);return el}
  add('h2','BARBERIANERA / HAMMAM LIF');
  const scene=add('canvas','');scene.width=320;scene.height=132;
  scene.setAttribute('aria-label','Psypo · Barberianera');
  const g=scene.getContext('2d');
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  let frame;
  function paint(t){
   rect(0,0,320,132,'#101b2b');
   for(let y=0;y<98;y+=9)for(let x=-13;x<320;x+=26)rect(x+(y%2)*13,y,25,8,'#213040');
   for(let x=0;x<320;x+=16)for(let y=98;y<132;y+=8)rect(x,y,16,8,(x/16+y/8)%2<1?'#303746':'#c7bda9');
   for(const x of [38,200]){
    rect(x,13,76,66,'#cca569');rect(x+3,16,70,60,'#779095');
    for(let i=0;i<38;i++)rect(x+44-i,19+i,6,1,'#a6c5c2');
    for(let i=0;i<6;i++)rect(x+5+i*12,8,5,4,'#fff0bd');
    rect(x-8,71,92,10,'#654838');rect(x-8,71,92,2,'#eac884');
    for(let i=0;i<3;i++){rect(x+3+i*9,60-i,6,11+i,'#3b4551');rect(x+4+i*9,57-i,4,3,'#fff2d4')}
    rect(x+34,97,8,18,'#777e87');rect(x+21,114,34,4,'#17212a');
    rect(x+16,72,44,29,'#66263b');rect(x+12,93,52,9,'#b04854');
    rect(x+19,69,38,6,'#bb5656');rect(x+10,87,8,12,'#d0d1cb');rect(x+57,87,8,12,'#d0d1cb');
   }
   for(let i=0;i<49;i++)for(let j=0;j<10;j++)rect(9+j,23+i,1,1,['#d66065','#faf1dc','#4475ae','#faf1dc'][Math.floor((i+j+t/80)%24/6)]);
   rect(7,19,14,4,'#ddb876');rect(7,72,14,4,'#ddb876');
   drawPose(g,'npc:psypo','talk',Math.floor(t/220)%4,123,32,4);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(paint);
  }
  const line=add('p','Psypo · Ahla bik! Take a seat. Can you hear the sea between the sounds of the street?');
  speech(scene,line);
  const link=add('a','Barberia Nera ↗');link.href='https://barberianera.github.io/';link.target='_blank';link.rel='noopener noreferrer';
  link.style.cssText='display:block;color:#00ff68;padding:12px 0';
  const close=add('button','Back to the street');localExit(room,close);
  room.onclose=()=>{cancelAnimationFrame(frame);hush();room.remove();launch.focus()};
  document.body.append(room);room.showModal();paint(0);
  chatter('psypo',line.textContent,session.volume?.()||0);
 };
 return launch;
}
