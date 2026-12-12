import {landscape} from '../shared/render/landscape.js';
import {drawPersona} from '../gf-core-preview/lab/persona.mjs';
import {drawPose} from '../shared/characters/sprites.js';
import {TUNIS_CAST,BELGRADE_CAST} from '../shared/characters/cast.js';

const $=id=>document.getElementById(id);
const ink='#171b28',mint='#00FF68',green='#32C96A',cream='#fff2d5',rose='#ff99ae';
const extra=(id,name,bio)=>({id:'npc:'+id,name,bio});
// Positions use scene pixels. NPC IDs come from Tunis street-life/chase-game
// and Belgrade scenes.json/street-life. Never use a cross-world fallback.
const streets={
 tunis:[
  [TUNIS_CAST[0],48,106,2,'idle'],[TUNIS_CAST[1],177,108,2,'idle'],
  [extra('hamma','Hamma','Look for Hamma on the coastal streets.'),12,91,1,'cycle'],
  [extra('rambo','RAMBO','In La Goulette, listen for RAMBO and BORHEN playing together.'),116,87,1,'dance'],
  [extra('borhen','BORHEN','The darbuka and snare belong to the street performance in Petite Sicile.'),137,88,1,'dance']
 ],
 belgrade:[
  [BELGRADE_CAST[0],77,107,2,'idle'],[BELGRADE_CAST[1],164,104,2,'idle'],
  [extra('miki','Miki','Watch for Miki on the streets of Belgrade.'),215,93,1,'walk'],
  [extra('baka','Baka Zora','Baka Zora leaves a shopping list behind as she rides away.'),18,95,1,'cycle'],
  [extra('ana','Ana','Meet Ana at Trg Republike.'),115,91,1,'talk']
 ]
};

// Low-resolution integer drawing keeps the scenes crisp at different sizes.
let g,seed;
const rand=n=>Math.floor(((seed=(1664525*seed+1013904223)>>>0)/4294967296)*n);
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function line(...args){landscape(g).line(...args)}
function disc(...args){landscape(g).disc(...args)}
function rooftop(){
 const {sky,skyline,cable,rail,pavement}=landscape(g);
 sky(480,122,['#22243e','#675478','#ce7982','#ffc293']);
 for(let i=0;i<170;i++)box(rand(480),rand(65),1,1,'#fff6ca99');
 disc(345,61,37,'#ffcb99');disc(345,61,35,'#ffdfae');
 for(let i=0;i<8;i++)box(304,61+i*5,82,1+Math.floor(i/3),'#dd8581');
 for(let i=0;i<38;i++)box(rand(480),30+rand(59),8+rand(48),1+rand(2),'#ffb89660');
 skyline(480,123,43,'#70566d','#66526a','#e19989');
 skyline(480,129,40,'#484359','#35354b','#ffc194');
 skyline(480,132,29,'#292c3e','#1f2335','#f9a777');
 // Radio mast with a double lattice, antenna and suspended leads.
 for(let i=0;i<7;i++){
  const x=427-i;
  line(x,33+i*13,426-i,46+i*13,ink);line(432+i,33+i*13,433+i,46+i*13,ink);
  line(x,33+i*13,433+i,46+i*13,ink);line(432+i,33+i*13,426-i,46+i*13,ink);
 }
 box(429,6,2,32,ink);box(421,32,18,2,ink);box(424,22,12,1,ink);
 cable(204,-2,430,34,33);cable(214,-3,430,34,26);cable(430,35,480,14,7);
 rail(480,118);pavement(480,132,'#494459');
 // Chips along the concrete ledge catch the last light.
 for(let i=0;i<460;i++)box(rand(480),133+rand(25),rand(3)+1,1,i%4?'#14152a3a':'#f9cfa63a');
 box(0,158,480,18,'#212433');box(0,160,480,2,'#666276');

}
function coast(){landscape(g).coast()}
function concrete(){landscape(g).concrete()}
function basement(){
 box(0,0,162,72,'#151a20');
 const {sky,skyline}=landscape(g);
 sky(162,60,['#242338','#ae6876']);
 skyline(162,58,30,'#383444','#292939','#ffd392');
 box(0,58,162,14,'#252733');
}
function recording(x,y,frame){
 // Keep the creator's bandana, headphones and shoulders. Draw a seated lower body.
 const p=(a,b,w,h,c)=>box(x+a,y+b,w,h,c);
 const slat='#a06b50',edge='#dea375',dark='#4b3841',steel='#7d8491';
 for(const a of [-15,58]){p(a,30,4,38,ink);p(a,30,1,34,steel);p(a-2,66,9,2,ink)}
 for(const b of [31,38,45,52]){
  p(-23,b,92,6,dark);p(-23,b,92,4,slat);p(-23,b,92,1,edge);
  for(const a of [-15,59])p(a,b+2,2,1,ink);
 }
 // Reuse the approved portrait, clipped just below the waist.
 g.drawImage(portrait,0,0,48,43,x,y,48,43);
 p(13,42,25,10,ink);p(14,43,23,7,'#484c4b');
 for(const a of [11,29]){
  p(a,47,14,17,ink);p(a+1,47,11,15,'#53565d');p(a+2,49,9,2,steel);
  p(a+2,53,6,5,'#40424c');p(a+2,53,6,1,steel);
  p(a-2,63,15,4,ink);p(a-2,66,15,1,cream);
 }
 p(13,40,9,4,'#c59b80');p(31,38,10,5,'#c59b80');
 // Headphone cable and handheld stereo recorder with twin microphone capsules.
 line(x+39,y+19,x+44,y+24,ink);line(x+44,y+24,x+44,y+38,ink);
 p(39,38,6,1,ink);p(34,29,9,14,ink);p(35,30,7,12,'#626778');
 p(34,25,3,5,cream);p(40,25,3,5,cream);
 p(35,32,7,4,'#0c2820');p(36,33,2+frame,1,mint);p(36,35,4,1,green);
 p(37,38,2,2,'#ff6369');p(32,39,5,3,'#e0b69a');
 // Field bag and notebook on the bench.
 p(-11,44,16,8,ink);p(-9,45,12,5,'#606476');p(-5,46,4,2,green);
 p(-8,41,12,2,cream);p(-8,43,12,1,rose);
}
const portrait=document.createElement('canvas');portrait.width=48;portrait.height=64;
drawPersona(portrait.getContext('2d'));
// Small bitmap alphabet drawn only for the title. The text remains in the h1.
function title(){
 const font={G:[15,16,16,23,17,17,15],I:[31,4,4,4,4,4,31],R:[30,17,17,30,20,18,17],V:[17,17,17,17,17,10,4],N:[17,25,25,21,19,19,17],A:[14,17,17,31,17,17,17],"'":[4,4,8,0,0,0,0],S:[15,16,16,14,1,1,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31]};
 const c=$('lettering');c.width=113;c.height=34;g=c.getContext('2d');
 for(const [word,y,color] of [["GIRVINIA'S",0,cream],['ARCADES',17,mint]]){
  let x=0;
  for(const ch of word){
   if(ch==="'")x-=3;
   font[ch].forEach((bits,j)=>{for(let i=0;i<5;i++)if(bits&(16>>i))box(x+i*2,y+j*2,3,2,color)});
   x+=ch==="'"?7:12;
  }
 }
 c.hidden=false;
}
title();
const layers=new Map(),selected={};
for(const [id,paint] of Object.entries({roof:rooftop,tunis:coast,belgrade:concrete,booth:basement})){
 const c=$(id),bg=document.createElement('canvas');
 bg.width=c.width;bg.height=c.height;g=bg.getContext('2d');seed=72;paint();
 layers.set(id,{bg,ctx:c.getContext('2d'),visible:true});
}
function render(id,time){
 const {bg,ctx}=layers.get(id);g=ctx;g.drawImage(bg,0,0);
 const frame=Math.floor(time/270)%4;
 if(id==='roof'||id==='booth'){
  const roof=id==='roof',x=roof?326:57,y=roof?72:0;
  if(roof){
   disc(430,7,2,frame===0?cream:rose);
   for(let i=0;i<3;i++){
    const a=254+(i*43+time/260)%132,b=27+i*6;
    line(a,b,a+3,b+2,ink);line(a+3,b+2,a+6,b,ink);
   }
  }
  recording(x,y,frame);
  return;
 }
 const cast=streets[id];
 cast.forEach(([person,x,ground,s,pose],i)=>{
  if(pose==='walk'||pose==='cycle')x+=Math.round(8*Math.sin(time/2700));
  box(x+2,ground,12*s,2,'#19192455');
  drawPose(g,person.id,pose,(frame+i)%4,x,ground-22*s,s);
  if(i===selected[id]){
   const y=ground-22*s-8+(frame===1?1:0);
   box(x+8*s-3,y,7,2,ink);box(x+8*s-2,y+2,5,2,ink);box(x+8*s,y+4,1,1,ink);
   box(x+8*s-2,y,5,1,mint);box(x+8*s-1,y+1,3,1,mint);
  }
 });
}
for(const panel of document.querySelectorAll('.meet')){
 const id=panel.dataset.city,group=panel.querySelector('.portraits');
 const buttons=streets[id].map(([person],i)=>{
  const b=document.createElement('button'),c=document.createElement('canvas');
  b.type='button';c.width=20;c.height=24;c.setAttribute('aria-hidden','true');
  drawPose(c.getContext('2d'),person.id,'idle',0,2,1,1);
  b.append(c,person.name);group.append(b);
  b.onclick=()=>{
   selected[id]=i;
   buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
   panel.querySelector('p').textContent=person.bio;
   render(id,0);
  };
  return b;
 });
 panel.hidden=false;buttons[0].click();
}
for(const id of layers.keys())render(id,0);
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)layers.get(entry.target.id).visible=entry.isIntersecting;
 });
 for(const id of layers.keys())observer.observe($(id));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),toggle=$('motion');
let paused=reduced.matches,timer,elapsed=0;
function schedule(){
 clearInterval(timer);
 toggle.textContent=paused?'Resume motion':'Pause motion';
 if(paused||document.hidden)return;
 timer=setInterval(()=>{
  elapsed+=140;
  for(const [id,layer] of layers)if(layer.visible)render(id,elapsed);
 },140);
}
toggle.hidden=false;
toggle.onclick=()=>{paused=!paused;schedule()};
reduced.addEventListener('change',()=>{paused=reduced.matches;schedule()});
document.addEventListener('visibilitychange',schedule);
schedule();
$('arcade-play').addEventListener('click',()=>$('arcade-stage').scrollIntoView({block:'center'}));
