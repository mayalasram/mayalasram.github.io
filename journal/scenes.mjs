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
function line(x,y,X,Y,c){
 const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
}
function disc(x,y,r,c){
 for(let j=-r;j<=r;j++){const d=Math.floor(Math.sqrt(r*r-j*j));box(x-d,y+j,2*d+1,1,c)}
}
function sky(w,h,colors){
 const grad=g.createLinearGradient(0,0,0,h);
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
 box(0,0,w,h,grad);
 for(let i=0;i<130;i++)box(rand(w),rand(h),rand(15)+1,1,'#ffdfdc12');
}
function cable(x,y,X,Y,sag,c=ink){
 for(let i=x;i<=X;i++){
  const t=(i-x)/(X-x);
  box(i,y+(Y-y)*t+4*t*(1-t)*sag,1,1,c);
 }
}
function skyline(w,base,height,tone,side,light){
 for(let x=-3;x<w;){
  const size=10+rand(22),y=base-8-rand(height);
  box(x,y,size,base-y,tone);box(x,y,4,base-y,side);
  box(x+3,y-3,7,3,tone);if(rand(3)===0)box(x+5,y-10,1,10,tone);
  for(let a=x+6;a<x+size-2;a+=5)for(let b=y+4;b<base-3;b+=5)
   box(a,b,3,2,rand(7)===0?light:side);
  x+=size+rand(3);
 }
}
function pavement(w,y,tone){
 box(0,y,w,120,tone);box(0,y,w,2,'#ffe8d383');
 for(let i=0;i<180;i++)box(rand(w),y+2+rand(47),1+rand(7),1,'#171c3028');
 for(let x=-50;x<w+80;x+=36)line(x,y,x+(x-w/2)*.25,y+50,'#25253c56');
}
function rail(w,y){
 for(let x=1;x<w;x+=17)box(x,y,2,15,ink);
 box(0,y,w,2,ink);box(0,y+6,w,1,ink);box(0,y-1,w,1,'#cabaac');
}
function speaker(x,y){
 box(x,y,32,53,'#10151d');box(x+2,y+2,28,48,'#414551');box(x+4,y+3,24,45,'#222431');
 for(const [offset,r] of [[12,7],[34,12]]){
  disc(x+16,y+offset,r,'#777580');disc(x+16,y+offset,r-1,ink);
  disc(x+16,y+offset,r-3,'#484b5c');disc(x+16,y+offset,3,'#141824');
 }
 box(x+4,y+49,4,1,green);
}
function decks(x,y){
 box(x,y,101,30,ink);box(x+1,y+1,99,18,'#797a84');box(x+2,y+2,97,15,'#4b5060');
 for(const d of [21,79]){
  for(let k=-7;k<=7;k++){
   const w=Math.round(Math.sqrt(49-k*k)*2.3);
   box(x+d-w,y+9+k,w*2,1,k%3?'#1d1d29':'#2f3042');
  }
  box(x+d-5,y+7,10,4,d===21?green:rose);
  line(x+d+14,y+3,x+d+9,y+10,cream);
 }
 for(let k=0;k<5;k++){box(x+40+5*k,y+3,2,13,ink);box(x+39+5*k,y+4+rand(10),4,2,cream)}
 box(x+2,y+22,97,4,'#303545');box(x+4,y+23,12,1,mint);
}
function rooftop(){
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
 box(0,158,480,18,'#212433');box(0,160,480,2,'#666276');
 speaker(258,89);speaker(414,89);
 box(297,134,111,23,'#212231');box(300,142,105,11,'#111522');
}
function palm(x,y,h){
 for(let j=0;j<h;j++)box(x+Math.sin(j/h*2)*3,y-j,4,1,j%5?'#584352':'#a66f5d');
 for(let i=-3;i<=3;i++){
  for(let k=0;k<23;k++){
   const xx=x+3+i*k*.44,yy=y-h-k*(1.6-Math.abs(i)*.23)+k*k*.061;
   box(xx,yy,3,k%3?4:7,i%2?'#225657':'#36706a');
  }
 }
}
function house(x,y,w){
 box(x,y,w,81-y,'#f6e2c4');box(x,y,5,81-y,'#c7acac');
 box(x-2,y,w+4,3,'#fff2d9');box(x,y+4,w,2,'#b1a4ab');
 const blue='#275587';
 for(let a=x+8;a<x+w-6;a+=13){
  box(a,y+10,8,14,blue);box(a+3,y+10,1,14,'#6a9db6');
  box(a-1,y+24,10,2,'#a99da8');
 }
 disc(x+15,66,8,blue);box(x+7,66,17,16,blue);box(x+15,59,1,23,'#202f5d');
 for(let i=0;i<4;i++){box(x+10,65+i*4,1,1,cream);box(x+20,65+i*4,1,1,cream)}
}
function coast(){
 sky(256,64,['#649bb1','#afd3d1','#ffceaf']);disc(160,33,13,'#fff0c5');
 for(let i=0;i<25;i++)box(rand(256),13+rand(26),rand(24)+3,2,'#fff5e798');
 for(let i=0;i<95;i++)box(i*3,57-4*Math.sin(i/5)-rand(4),3,15,'#668999');
 box(0,58,256,31,'#337e93');
 for(let i=0;i<130;i++)box(rand(256),58+rand(26),3+rand(11),1,'#83ccc6');
 for(let i=0;i<18;i++)box(147+rand(24),58+rand(24),8,1,cream);
 house(-13,29,53);house(33,44,37);house(210,25,57);
 for(let i=0;i<55;i++)disc(204+rand(48),30+rand(12),rand(3)+1,['#934c70','#d75b83','#fc9cb1','#436059'][rand(4)]);
 palm(80,86,44);palm(239,85,55);
 rail(256,76);pavement(256,88,'#c79987');
 box(0,110,256,5,'#836575');box(0,111,256,1,'#f3c298');
}
function concrete(){
 sky(256,83,['#464966','#b38383','#f7b079']);disc(153,34,17,'#ffd599');
 skyline(256,85,36,'#6b6170','#594f62','#f4ae7d');
 // The twin towers and their skybridge.
 for(const [x,w] of [[82,24],[112,15]]){
  box(x,20,w,63,'#393849');box(x+3,20,w-3,63,'#837573');
  for(let y=24;y<80;y+=4)for(let j=x+5;j<x+w-1;j+=4)box(j,y,3,2,rand(8)?'#434251':'#ffc88c');
 }
 box(84,16,43,6,'#514d59');box(86,17,39,1,'#c59b81');
 box(110,11,19,6,'#4b4555');box(114,9,11,2,'#a77f73');box(119,3,1,6,ink);
 for(const [x,y,w] of [[-6,24,61],[191,15,70]]){
  box(x,y,w,75,'#4b4959');
  for(let b=y+3;b<85;b+=10){
   box(x,b,w,2,'#a08c84');
   for(let a=x+3;a<x+w-6;a+=10)box(a,b+3,7,5,rand(6)?'#303046':'#f4ae71');
  }
  for(let a=x;a<x+w;a+=20)box(a,y,3,70,'#797078');
 }
 for(let i=0;i<57;i++)disc(rand(256),72+rand(12),3+rand(6),'#303947');
 box(0,84,256,10,ink);pavement(256,92,'#716875');
 for(const x of [57,182]){
  box(x,39,2,55,ink);box(x-5,37,12,2,ink);box(x-4,39,4,2,cream);
 }
 cable(0,30,58,42,3);cable(58,42,183,42,10);cable(58,37,183,37,8);cable(183,42,256,24,6);
 box(0,111,256,4,'#343746');box(0,111,256,1,'#b29b89');
}
function basement(){
 box(0,0,162,72,'#151a20');speaker(5,14);speaker(125,14);
 for(let i=0;i<13;i++)box(41+i*6,24-rand(18),3,18,'#275347');
}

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
  drawPersona(g,x,y,1,frame);seed=143;
  decks(x-25,y+42);
  for(let i=0;i<17;i++){
   const h=1+Math.round(3+3*Math.sin(i*3+time/240));
   box(x-5+4*i,y+70-h,2,h,i%4?green:rose);
  }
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
