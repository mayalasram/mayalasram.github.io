// Coordinates in stage units. A landing on the scanner banks a checkpoint.
export const belts=[
 [0,212,243,0],[279,190,152,18],[473,167,132,0],[641,203,205,28],
 [867,174,166,-18],[1073,147,121,0],[1231,192,196,32],
 [1476,165,149,0],[1668,201,240,0]
];
export const tags=[[183,174],[367,149],[551,126],[795,161],[970,128],[1140,106],[1320,150],[1555,126],[1752,158]];
export const cart=t=>798+Math.sin(t*2)*13;
export const arrival=()=>({x:55,y:212,dx:0,dy:0,floor:0,time:0,grace:.12,queue:0,check:0,flash:0,items:new Set(),won:false,falls:0});
export function advance(s,axis,jump,dt){
 if(s.won)return;
 s.time+=dt;
 if(s.flash>0){s.flash-=dt;return}
 if(jump)s.queue=.16;
 if(s.floor>=0)s.grace=.115;
 const belt=belts[s.floor]?.[3]||0;
 s.dx+=(axis*152+belt-s.dx)*Math.min(1,(s.floor<0?10:21)*dt);
 if(s.queue>0&&s.grace>0){
  s.dy=-333;s.queue=s.grace=0;s.floor=-1;
 }
 s.queue-=dt;s.grace-=dt;
 const old=s.y;
 s.x=Math.min(1880,Math.max(12,s.x+s.dx*dt));s.dy+=735*dt;s.y+=s.dy*dt;
 s.floor=-1;
 belts.forEach(([x,y,w],i)=>{
  if(s.dy>=0&&old<=y&&s.y>=y&&s.x>=x-6&&s.x<=x+w+6){
   s.y=y;s.dy=0;s.floor=i;
   if(i===2||i===5||i===7)s.check=Math.max(s.check,i);
  }
 });
 tags.forEach(([x,y],i)=>{if(Math.hypot(x-s.x,y-s.y+23)<33)s.items.add(i)});
 if(s.dy>0&&old<=180&&s.y>=180&&Math.abs(s.x-cart(s.time))<23){s.dy=-235;s.grace=0;return}
 if(s.y>284||(Math.abs(s.x-cart(s.time))<23&&s.y>180&&s.y<212)){
  const [x,y]=belts[s.check];
  Object.assign(s,{x:x+34,y,dx:0,dy:0,floor:s.check,flash:.35,queue:0,falls:s.falls+1});
 }
 if(s.floor===8&&s.x>=1810)s.won=true;
}
