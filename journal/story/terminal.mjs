import {belts,tags,cart} from './belt.mjs';
import {drawMapPlayer} from '../../shared/characters/sprites.js?v=duet2';
import {cast} from './book.mjs';
import {words as w} from './takes.mjs';

export function terminal(canvas,city,role){
 const tunis=city==='Tunis',code=tunis?'TUN':'BEG',air=tunis?'TUNISAIR':'AIR SERBIA';
 const id=cast[city][role],ink='#0b1827',cream='#fff3d3',green='#00ff68',gold='#ffbd57',red='#ed4459';
 const g=canvas.getContext('2d',{alpha:false});
 let width=480,height=270;
 function resize(){
  const r=canvas.getBoundingClientRect();
  width=Math.round(Math.min(590,Math.max(300,270*(r.width/r.height||1.78))));
  height=Math.max(270,Math.round(width*r.height/(r.width||480)));
  canvas.width=width*2;canvas.height=height*2;g.scale(2,2);g.imageSmoothingEnabled=false;
 }
 resize();
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 function path(c,...pts){
  g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();
 }
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function label(str,x,y,c=cream,size=10){
  g.fillStyle=c;g.font='bold '+size+'px monospace';g.fillText(str,x,y);
 }
 function grad(y,h,...colors){
  const a=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a;
 }
 function plane(x,y,t){
  g.save();g.translate(x,y);g.rotate(-.035);
  for(const a of [-26,42]){box(a,5,2,12,ink);disc(a,16,4,ink);disc(a,16,1.6,'#c5d4da')}
  path(tunis?red:'#153868',-69,-2,-86,-40,-73,-40,-40,-5);
  path(cream,-74,-30,-63,-17,-73,-21);
  path('#b4c3d2',-12,0,-46,-30,-37,-30,18,-3);
  path(grad(-10,22,'#fff','#e4e6ea','#8193a9'),-83,-8,61,-8,72,-3,81,4,78,8,58,12,-42,10,-78,1);
  path(ink,56,-6,63,-6,70,-1,56,-2);
  box(-57,3,113,1.6,red);
  for(let i=-55;i<0;i+=6)box(i,-3,3,3,ink);
  label(air,5,0,tunis?'#b51c39':ink,7);
  path('#cedae5',-5,3,21,4,-35,27,-53,27);
  box(-13,12,24,10,'#788b9e');box(-12,13,21,4,cream);box(8,13,3,8,ink);
  if(Math.sin(t*6)>.55)disc(-8,-9,2,red);
  g.restore();
 }
 function sky(t,offset){
  box(0,-height,width,height+270,grad(0,195,...(tunis?['#354778','#ee8f71','#ffdb98']:['#161f51','#87689e','#edb69b'])));
  const sun=width*.74;
  for(let j=5;j>0;j--)disc(sun,89,20+j*10,'#ffde9120');
  disc(sun,89,24,cream);
  for(let i=0;i<12;i++)box((i*191+t*3)% (width+120)-120,41+i*8,30+i*7,1.4,'#fff4cc55');
  for(let i=0;i<2;i++)for(let j=-2;j<10;j++){
   const x=j*94-offset*(.04+i*.053)%94;
   path(i?'#544460':'#ab6a79',x,176,x+37,111+i*18+11*Math.sin(j),x+67,137+i*7,x+96,127+i*14,x+120,176);
  }
  for(let i=-1;i<18;i++){
   const x=i*42-offset*.28%42,h=9+10*(1+Math.sin(i*17));
   box(x,172-h,41,h,'#293349');box(x,175-h,40,3,'#ffce80');
   for(let j=0;j<8;j++)box(x+j*5,174-h,2,6,ink);
  }
  const tower=width*.2-offset*.23%width;
  box(tower,97,9,76,ink);box(tower-11,89,31,12,ink);box(tower-9,91,27,4,'#71c8df');
  box(tower+3,67,2,24,ink);disc(tower+4,67,2,red);
  box(0,172,width,height,grad(172,110,'#536075','#101829'));
  for(let i=0;i<20;i++){
   const x=i*38-offset%38;box(x,188,22,2,cream);disc(x,178,1.6,gold);
   path('#fac78433',x,181,x+2,181,x+9,248,x-3,248);
  }
 }
 function luggage(x,y){
  box(x-6,y-33,12,10,ink);box(x-4,y-31,8,8,cream);
  box(x-15,y-25,30,24,ink);box(x-14,y-24,28,21,green);
  for(const i of [-9,7]){box(x+i,y-24,3,21,'#168555');disc(x+i+1,y-1,2,ink)}
  box(x+2,y-21,9,10,cream);label('17',x+2,y-14,ink,7);
 }
 function actor(x,y,pose,t,scale=2,flip=false){
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  drawMapPlayer(g,tunis?id:id.toLowerCase(),pose,Math.floor(t*9)%4,-8*scale,-21*scale,scale);g.restore();
 }
 function draw(s,phase,t){
  const cam=Math.max(0,Math.min(1908-width,s.x-width*.32));
  g.save();g.translate(0,(height-270)*.54);
  sky(t,phase==='land'?t*78:cam);
  if(phase==='land'){
   const p=Math.min(1,t/4.6);
   plane(width*(.06+.59*(1-(1-p)**2)),61+107*Math.min(1,p*1.6),t);
   if(p>.62)for(let i=0;i<8;i++)disc(width*.56-80*(p-.62)-i*4,181-i%3,3+i,'#fff6db22');
   box(15,17,133,37,ink);label(code,23,42,gold,22);label(air,75,33);label(w('ARRIVÉES','ARRIVALS'),75,45,green,8);
  }else if(phase==='found'){
   box(0,193,width,78,ink);box(0,192,width,2,green);
   const x=width/2-32+Math.min(1,t*.85)*24;
   actor(x,193,t<1.19?'walk':'win',t,3);luggage(width/2+29,193);
   for(let i=0;i<25;i++)disc(width/2+95*Math.cos(i*12)*Math.min(1,t),154-74*Math.sin((i+1)*.2)*Math.min(1,t)+t*6,1.5,i%2?green:gold);
   box(width/2-105,54,210,35,cream);path(cream,width/2-17,87,width/2,87,width/2-14,99);
   label(w('Ah, enfin ma valise !','My suitcase, finally!'),width/2-88,77,ink,14);
  }else{
   g.translate(-cam,0);
   for(let i=0;i<21;i++){box(i*98,0,5,214,'#142039');box(i*98+5,0,1,214,'#fff8cf88')}
   box(414,-height,1040,height+280,grad(0,260,'#071220','#194659','#061222'));
   for(let i=0;i<10;i++){
    const x=414+i*104;
    box(x,-height,8,height+270,ink);box(x+9,0,2,270,'#42778c');
    box(x+12,72,90,62,'#0b1c2f');box(x+16,77,83,49,'#102a40');
    for(let j=0;j<5;j++)box(x+20,81+j*9,76,3,'#204660');
    path('#64e9ff17',x+25,51,x+90,51,x+126,221,x-14,221);
    box(x+24,46,66,5,'#c6fffb');box(x+23,42,68,3,'#59dbf288');
    box(x+11,151,95,6,'#103040');
   }
   for(let i=0;i<5;i++){
    const x=[49,457,867,1221,1636][i];box(x,22,112,20,ink);
    label([code+'  /  01',w('BAGAGES  ›','BAGGAGE  ›'),w('02  /  TRI','02  /  SORT'),'03  /  SCAN',w('04  /  SORTIE','04  /  EXIT')][i],x+7,36,gold,11);
   }
   for(const [i,[x,y,b,speed]] of belts.entries()){
    box(x,y,b,height,'#101c2b');box(x,y,b,17,'#37465b');
    for(let j=5;j<b-4;j+=10){disc(x+j,y+8,4,ink);disc(x+j,y+8,1.8,'#8aa0ab')}
    box(x,y,b,3,speed?gold:'#cde8e9');
    for(let j=0;j<b-14;j+=22)box(x+((j+speed*t*2+b*20)% (b-12)),y+1,10,2,ink);
    if([2,5,7].includes(i)){
     box(x+18,y-62,3,62,'#82b0b8');box(x+18,y-62,33,11,s.check>=i?green:cream);
     label(w('RELAIS','SAVE'),x+22,y-53,ink,8);
    }
   }
   const a=cart(s.time);
   box(a-17,184,34,15,red);box(a-12,188,24,4,ink);disc(a-10,200,4,ink);disc(a+10,200,4,ink);
   label('!',a-4,178,cream,15);
   tags.forEach(([x,y],i)=>{
    if(s.items.has(i))return;
    const u=y+3*Math.sin(t*4+i);
    box(x-6,u-8,12,16,gold);box(x-4,u-4,8,2,ink);box(x-4,u,8,1,ink);
   });
   luggage(1830,201);
   actor(s.x,s.y,s.floor<0?'jump':Math.abs(s.dx)>7?'run':'idle',t,2,s.dx<0);
   if(s.flash>0)box(cam,-height,width,height*2,'#fb778044');
   g.translate(cam,0);
  }
  g.restore();
  if(phase==='play'){
   box(0,0,width,19,ink);label(code,8,13,cream);box(43,8,width-104,3,'#43516a');
   box(43,8,(width-104)*s.x/1810,3,green);label('X '+s.items.size+'/9',width-50,13,gold);
  }
 }
 return {draw,resize,air};
}
