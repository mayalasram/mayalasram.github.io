import {cast} from './book.mjs';
import {paint} from '../../shared/walk/scenery.js?v=crate1';
import {cities} from '../../shared/walk/routes.js?v=crate1';
import {drawMapPlayer,drawPose} from '../../shared/characters/sprites.js?v=duet2';
import {target,enemyX,patrol} from './motion.mjs?v=flight1';
import {words as w} from './takes.mjs';

const ink='#101622',paper='#fff0d0',mint='#53edac',rose='#ff809b',gold='#ffcb77';
const frame=(t)=>Math.floor(t*8)%4;
export function reel(canvas,city,role,c){
 const g=canvas.getContext('2d'),tn=city==='Tunis';
 const tile=document.createElement('canvas');tile.width=480;tile.height=180;
 canvas.width=480;canvas.height=224;g.imageSmoothingEnabled=false;
 const place=cities[city.toLowerCase()].places.get(c.stop);
 paint(tile.getContext('2d'),city.toLowerCase(),place);
 const ids=cast[city].map(v=>tn?v:v.toLowerCase());
 const box=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),a,b)};
 const text=(str,x,y,col=paper,size=12)=>{g.fillStyle=col;g.font='bold '+size+'px monospace';g.fillText(str,x,y)};
 function line(x,y,u,v,col,width=1){
  g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 }
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function actor(i,x,y,pose,t,z=2,flip=false){
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  (i===role?drawMapPlayer:drawPose)(g,ids[i],pose,frame(t),-8*z,-21*z,z);g.restore();
 }
 function bg(t,dark=.26){
  const pan=9*Math.sin(t*.41+c.n);
  g.drawImage(tile,-14+pan,-1,508,226);
  const shade=g.createLinearGradient(0,0,0,224);
  shade.addColorStop(0,tn?'#94294244':'#192f6277');shade.addColorStop(.66,'#11192800');shade.addColorStop(1,'#060916aa');
  box(0,0,480,224,shade);box(0,0,480,224,'rgba(8,12,24,'+dark+')');
 }
 function waveform(x,y,width,t,col){
  for(let i=0;i<width;i+=3){
   const h=2+12*Math.abs(Math.sin(i*.053+t)*Math.cos(i*.2+t));
   box(x+i,y-h,2,h*2,col);
  }
 }
 function cut(t,who,won){
  const p=Math.min(1,t/3),q=1-(1-p)**3;
  g.save();g.translate(240,112);g.scale(1.09-.09*q,1.09-.09*q);g.translate(-240,-112);
  bg(t,.12);
  const night=c.n>=11&&c.n<20;
  if(night)box(0,0,480,224,'#16153544');
  if(c.n===1||c.n>=19){
   for(const x of [154-16*q,292+18*q]){
    box(x,143,32,5,ink);box(x,111,4,60,ink);box(x+28,148,4,23,ink);box(x,116,31,4,gold);
   }
  }
  for(let i=0;i<2;i++){
   const depart=[4,11,17,18].includes(c.n)&&i!==who;
   const x=(i?307:166)+(i?1:-1)*(depart?140*q:122*(1-q));
   actor(i,x,177,(p<.86||depart)?'walk':won&&i===role?'win':i===who?'talk':'idle',t,3,i===1);
  }
  // Diegetic objects on the edit table, with moving reels and a film strip.
  box(194,138,92,26,'#20202a');box(185,164,110,6,'#694252');
  for(const x of [192,282])box(x,170,5,22,ink);
  if([2,6,8,12,15,17,18].includes(c.n)){
   for(let i=0;i<3;i++){
    const x=200+i*25,y=139-Math.floor(q*i*6);
    box(x,y,25,23,paper);g.drawImage(tile,i*126,22,111,99,x+2,y+2,21,16);
   }
  }else{
   for(const x of [212,268]){
    disc(x,151,10,paper);disc(x,151,6,ink);
    disc(x+4*Math.sin(t*3),151+4*Math.cos(t*3),2,rose);
   }
   box(228,147,24,7,mint);box(230,149,Math.floor(t*12)%19,3,ink);
  }
  g.restore();
  box(0,0,480,22,ink);box(0,198,480,26,ink);
  text(String(c.n).padStart(2,'0')+'  /  '+place.name,13,15,paper);
  disc(411,11,3,rose);text('00:17',425,15,rose);
  waveform(14,211,120,t,tn?gold:mint);text(won?c.item:cast[city][who],160,215);
  for(let i=0;i<4;i++){
   const x=i%2?456:22,y=i<2?34:184;
   box(x,y,i%2?-16:16,2,paper);box(x,y,2,i<2?11:-11,paper);
  }
 }
 function play(s){
  const t=s.t,mode=s.mode;
  bg(t,mode==='jump'||mode==='duel'?.34:.64);
  if(mode==='jump'){
   s.ledges.forEach(([x,y,width],i)=>{
    box(x,y,width,225-y,ink);box(x,y,width,4,'#cab3a0');
    for(let j=6;j<width-6;j+=16)box(x+j,y+12,8,17,j%3? '#304755':'#87684f');
    if(i>=s.score){
     const u=x+width/2,v=y-27+3*Math.sin(t*4+i);
     disc(u,v,10,i===s.score?gold:paper);text(i+1,u-4,v+4,ink);
    }
   });
   if(!s.stun){
    const x=enemyX(s),y=s.ledges[2][1];box(x-10,y-15,20,15,rose);
    box(x-7,y-11,14,4,ink);box(x-5,y-10,3,2,paper);box(x+3,y-10,3,2,paper);
   }
   box(460,s.ledges[4][1]-54,3,54,mint);box(443,s.ledges[4][1]-54,19,12,mint);
   actor(role,s.x,s.y,s.floor<0?'jump':Math.abs(s.vx)>8?'run':'idle',t,1.5,s.vx<0);
  }else if(mode==='duel'){
   box(0,176,480,48,ink);box(0,175,480,2,gold);
   const strike=s.wind>0&&s.wind<.21;
   actor(role,s.x,175,s.guard?'crouch':s.hit?'hurt':s.attack?'push':'idle',t,4);
   g.save();g.globalAlpha=.78;actor(role,s.foe,175,s.stun?'hurt':s.wind?'push':'idle',t,4,true);g.restore();
   if(s.guard){box(s.x+15,115,5,58,mint);box(s.x+22,121,2,43,mint)}
   if(s.attack)box(s.x+12,128,44*Math.sin(Math.PI*s.attack/.32),10,gold);
   if(strike)box(s.foe-60,128,54,10,rose);
   if(s.wind){box(s.foe-25,66,50,7,rose);box(s.foe-25,66,50*s.wind/.68,7,paper);text('!',s.foe-4,60,rose,19)}
   for(let i=0;i<Math.max(0,s.enemy);i++)box(308+i*30,12,25,8,rose);
   text(s.stun?w('RIPOSTE !','COUNTER!'):s.wind?w('GARDE !','GUARD!'):w('RAPPROCHE-TOI','CLOSE IN'),167,205,s.wind?rose:mint,15);
  }else if(s.path&&['walk','carry','route'].includes(mode)){
   const x=i=>40+i*40,y=i=>31+i*31;
   for(let j=1;j<6;j++)for(let i=1;i<10;i++){
    box(x(i)-19,y(j)-15,38,29,s.map[j][i]==='#'?'#1c2234':'#62717e');
    if(s.map[j][i]==='#')box(x(i)-19,y(j)-15,38,3,'#ab9688');
   }
   const [a,b]=s.path[Math.min(s.score,s.path.length-1)];
   disc(x(a),y(b),10+Math.sin(t*4),gold);text(Math.min(s.score+1,s.path.length),x(a)-4,y(b)+4,ink);
   if(mode==='walk')box(x(patrol(s))-12,y(5)-9,24,18,rose);
   actor(role,x(s.col),y(s.row)+11,s.wait?'walk':'idle',t,1.35);
   if(mode==='carry')box(x(s.col)-14,y(s.row)-22,28,3,gold);
  }else if(mode==='till'){
   text(s.sum+' / 10',204,40,gold,18);
   for(const a of s.drops){box(a.x-14,a.y-15,28,26,paper);text(a.v,a.x-5,a.y+4,ink,16)}
   actor(role,s.x,218,'run',t,1.5);box(s.x-30,182,60,5,mint);
  }else if(mode==='beat'){
   const now=t*.98;
   for(let i=0;i<6;i++)waveform(0,60+i*21,480,t+i,'#314158');
   box(86,63,48,104,'#00ff6833');box(109,51,2,128,paper);
   s.beats.forEach((b,i)=>{if(i>=s.score)disc(110+(b-now)*110,115,10,i===s.score?mint:gold)});
   if(s.n===14)text(w('4 · SILENCE','4 · REST'),175,200,paper);
  }else if(mode==='memory'){
   s.deck.forEach(({v,done},i)=>{
    const x=60+i%3*124,y=37+Math.floor(i/3)*87;
    box(x-3,y-3,115,78,s.index===i?mint:ink);
    box(x,y,109,72,done?'#24534a':'#343444');
    if(done||s.open.includes(i)||t<1.6){
     g.drawImage(tile,v*140,18,130,135,x+4,y+4,101,64);
     text(['◆','●','♥'][v],x+44,y+48,paper,26);
    }else text('0'+(i+1),x+44,y+41,paper,16);
   });
  }else if(mode==='dawn'){
   actor(role,190,174,'sit',t,3);actor(1-role,299,174,'sit',t,3,true);
   waveform(80,53,321,t,mint);box(80,30,320*s.lock/1.7,45,ink);
   box(221,97+38*s.lock,33,20,gold);disc(238,107+38*s.lock,5,ink);
  }else{
   const tx=55+370*target(s),px=55+370*s.pos;
   if(mode==='lens'||mode==='fold'){
    const dy=(px-tx)*.25;
    g.drawImage(tile,60,12,180,150,54,42,186,140);
    g.save();g.beginPath();g.rect(240,42,186,140);g.clip();
    if(mode==='fold'){g.translate(480,0);g.scale(-1,1)}
    g.drawImage(tile,mode==='fold'?60:240,12,180,150,mode==='fold'?54:240,42+dy,186,140);g.restore();
    box(239,42,2,140,paper);
   }else if(mode==='mix'){
    for(let i=0;i<3;i++){
     const x=130+i*110,value=i<s.score?s.targets[i]:i===s.score?s.pos:0;
     box(x-29,42,58,132,ink);
     for(let j=0;j<20;j++)box(x-23,161-6*j,46,4,j<value*20?(j>16?rose:mint):'#354553');
     box(x-29,161-120*s.targets[i],58,3,gold);
     text(['LOW','MID','HIGH'][i],x-14,36,i===s.score?gold:paper);
    }
   }else{
    waveform(38,82,406,mode==='splice'?0:t*.7,gold);
    waveform(38,132,406,(mode==='splice'?0:t*.7)+(px-tx)*.03,mint);
   }
   box(55,193,370,2,paper);box(tx-21,182,42,24,'#32C96A99');box(px-2,177,4,34,paper);
   box(tx-21,211,42*s.lock/.4,4,mint);
  }
  if(s.hit>0){g.strokeStyle=rose;g.lineWidth=6;g.strokeRect(2,2,476,220)}
  if(s.flash>0)disc(240,20,4+s.flash*20,mint);
  if(['jump','duel','walk','carry','till'].includes(mode))for(let i=0;i<s.life;i++)disc(24+i*14,15,5,rose);
  const total=s.targets?.length||s.beats?.length;
  if(mode!=='duel'&&mode!=='dawn'&&mode!=='till')text(s.score+' / '+(mode==='memory'?3:mode==='jump'?5:mode==='till'?'…':s.targets||mode==='beat'?total:s.path.length),403,21,paper);
 }
 return {play,cut};
}
