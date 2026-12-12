import {gfLabel} from '../locale/lang.mjs';
import {landscape} from '../render/landscape.js';
// Original interpretive scenes. No portraits of employees or downloaded artwork.
export function flowerShop(g,frame=0){
 const {box:b,disc:d,line:l,rand:r}=landscape(g,459);
 const ink='#1b2030',cream='#ffeecd',clay='#ac6249',leaf='#356756';
 b(0,0,480,200,'#aab9a2');
 for(let i=0;i<380;i++)b(r(480),r(200),r(7)+1,1,'#21343c1c');
 b(0,0,480,31,'#294236');b(0,30,480,2,'#32C96A');
 g.fillStyle=cream;g.font='bold 16px monospace';gfLabel(g, 'HANDS & PLANTS',24,20);
 g.fillStyle='#00FF68';g.font='bold 10px monospace';gfLabel(g, 'BOURGO MALL  /  DJERBA',310,19);
 b(0,133,480,67,'#be927b');
 for(let y=135;y<200;y+=16)b(0,y,480,1,'#905c57');
 for(let x=-10;x<530;x+=36)l(x,134,x+(x-240)*.24,200,'#8e605e');
 function pot(x,y,h){
  b(x-9,y-13,18,12,clay);b(x-11,y-15,22,4,'#efb183');b(x-8,y-1,17,2,ink);
  for(let j=-2;j<=2;j++){
   const u=x+j*6,v=y-17-r(h);
   if(x===188||x===281){
    l(x,y-16,u,v,leaf);
    for(let i=-8;i<=8;i++){
     const w=5-Math.floor(Math.abs(i)*0.62);
     b(u-w,v+i,2*w+1,1,'#508051');b(u-w/2,v+i,w+1,1,'#df98a3');
    }
    l(u,v-7,u,v+7,'#ffdbad');
    continue;
   }
   l(x,y-16,u,v,leaf);d(u,v,5,j%2?'#265349':'#4b845e');l(u-2,v+2,u+2,v-2,'#a4c979');
  }
 }
 for(const x of [17,276,425,460]){
  b(x,32,1,15,ink);pot(x,66,13);
  for(let i=0;i<13;i++)d(x+r(11)-6,64+i*3,3,i%3?leaf:'#8bb574');
 }
 for(let j=0;j<2;j++){
  const y=85+j*48;b(41,y,212,6,ink);b(41,y,212,3,'#edd1a2');
  for(let i=0;i<5;i++)pot(62+i*42,y-1,22);
 }
 for(const x of [22,281,442])pot(x,171,43);
 b(60,150,188,39,'#624440');b(56,146,196,6,'#ffe3ac');
 for(let x=65;x<246;x+=9)b(x,153,4,34,'#8d5950');
 for(const x of [315,405]){b(x-18,145,36,5,ink);b(x-12,150,24,23,clay)}
 for(const x of [99,157,210,315,405]){
  for(let i=0;i<23;i++){
   const u=x+r(39)-19,v=110+r(22)+(i+frame)%2;
   l(x,146,u,v,leaf);d(u,v,4,['#ffd6dc','#ce476c','#fff2ce','#ffbac7'][i%4]);d(u,v,1,'#ffc859');
  }
  for(let j=0;j<17;j++)b(x-18+j*.65,129+j,36-Math.floor(j*1.3),1,j%4?'#f3d5bf':'#fff4dc');
  b(x-11,140,22,3,'#a82c5b');
 }
}
export function venueInterior(g,city,id){
 const {box:b,disc:d,line:l}=landscape(g);
 const ink='#221e31',cream='#ffe6b9',gold='#dc9a57';
 if(city==='tunis'&&id==='mrabet'){
  for(let x=0;x<480;x+=120){
   for(let j=0;j<120;j++){
    const h=65-Math.floor(48*Math.sqrt(Math.max(0,1-((j-60)/54)**2)));
    b(x+j,0,1,h,'#743c46');b(x+j,h,1,4,gold);
   }
   b(x,42,10,80,cream);b(x,45,3,76,'#ae795f');b(x-2,46,14,6,gold);
   b(x+60,0,2,34,ink);d(x+61,38,10,gold);d(x+61,38,6,cream);
   b(x+50,29,23,3,ink);b(x+51,45,21,3,ink);
  }
  for(let x=0;x<480;x+=9)for(let y=94;y<115;y+=9){
   b(x,y,9,9,cream);d(x+4,y+4,4,'#34546d');d(x+4,y+4,2,gold);
  }
 }
 if(city==='belgrade'&&id==='moskva'){
  for(const x of [4,118,236,354,462]){
   b(x,0,15,111,'#772c45');b(x+3,0,4,111,'#a24c58');b(x,65,15,5,gold);
  }
  b(184,83,112,29,ink);l(184,83,277,49,ink);
  for(let i=0;i<5;i++)l(184,83+i,277,49+i,ink);
  b(275,51,2,32,ink);
  for(let x=188;x<292;x+=4){b(x,96,3,9,cream);if(x%12)b(x,96,2,5,ink)}
  for(const x of [187,288])b(x,111,5,20,ink);
  for(let x=16;x<90;x+=17){b(x,99,14,7,cream);b(x,101,14,2,'#bc4464');d(x+7,97,2,'#a51f42')}
 }
}

// Fictional display until the owner supplies showroom references.
export function bambooShop(g){
 const {box:b,line:l,disc:d,rand:r}=landscape(g,312);
 const dark='#302837',wood='#985838',gold='#e2ab65',cream='#ffe6bd';
 b(0,0,480,200,'#e8b684');
 b(0,135,480,65,'#a35e45');
 for(let y=140;y<200;y+=12)b(0,y,480,1,'#784341');
 for(let x=0;x<520;x+=35)l(x,135,x+(x-240)*.35,199,'#73413b');
 for(let i=0;i<700;i++)b(r(480),r(200),r(5)+1,1,'#42223a18');
 for(const x of [62,240,418]){
  d(x,82,50,cream);b(x-50,82,101,53,cream);
  d(x,82,44,'#557569');b(x-44,82,89,53,'#557569');
  d(x+16,75,18,'#f6ba81');
  for(let i=-3;i<=3;i++){
   l(x-31,135,x+i*11,87+r(22),'#263d38');
   d(x+i*11,87+r(22),9,i%2?'#293e3c':'#376057');
  }
 }
 b(0,0,480,26,dark);b(0,25,480,2,'#32C96A');
 g.font='bold 16px monospace';g.fillStyle=cream;gfLabel(g, 'COTÉ BAMBOO',184,18);
 for(const x of [146,334]){
  b(x,27,2,30,dark);d(x,73,6,cream);
  for(let i=0;i<20;i++)b(x-7-i,54+i,14+i*2,1,i%3?gold:wood);
  b(x-27,73,55,3,dark);
 }
 for(let i=0;i<22;i++)b(65+i*3,157+i,350-i*6,1,i%4?'#f0bf88':'#ad5753');
 for(const x of [121,359]){
  for(const side of [-1,1])b(x+side*39,140,6,32,dark);
  d(x,126,45,dark);d(x,126,42,gold);
  for(let i=-36;i<=36;i+=5)l(x,141,x+i,128-Math.floor(Math.sqrt(39**2-i**2)),wood);
  b(x-46,131,92,25,wood);b(x-41,126,82,18,cream);
  b(x-21,111,42,22,'#406357');b(x-16,115,32,2,'#86ac78');
  for(const dx of [-48,39])b(x+dx,121,10,31,gold);
 }
 for(const x of [194,277])b(x,155,8,25,dark);
 b(181,148,118,11,wood);b(178,145,124,6,gold);
 b(231,126,18,19,'#bc684b');b(234,120,12,8,cream);
 for(let i=-2;i<=2;i++){l(240,120,240+i*9,104+i*3,dark);d(240+i*9,104+i*3,5,'#809456')}
}
