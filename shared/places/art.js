import {landscape} from '../render/landscape.js';
// Original interpretive scenes. No portraits of employees or downloaded artwork.
export function flowerShop(g,frame=0){
 const {box:b,disc:d,line:l,rand:r}=landscape(g,459);
 const ink='#1b2030',cream='#ffeecd',clay='#ac6249',leaf='#356756';
 b(0,0,480,200,'#aab9a2');
 for(let i=0;i<380;i++)b(r(480),r(200),r(7)+1,1,'#21343c1c');
 b(0,0,480,31,ink);b(0,30,480,2,'#32C96A');
 g.fillStyle=cream;g.font='bold 16px monospace';g.fillText('HANDS & PLANTS',24,20);
 g.fillStyle='#00FF68';g.font='bold 10px monospace';g.fillText('BOURGO MALL  /  DJERBA',310,19);
 b(0,133,480,67,'#be927b');
 for(let y=135;y<200;y+=16)b(0,y,480,1,'#905c57');
 for(let x=-10;x<530;x+=36)l(x,134,x+(x-240)*.24,200,'#8e605e');
 function pot(x,y,h){
  b(x-9,y-13,18,12,clay);b(x-11,y-15,22,4,'#efb183');b(x-8,y-1,17,2,ink);
  for(let j=-2;j<=2;j++){
   const u=x+j*6,v=y-17-r(h);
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
   l(x,146,u,v,leaf);d(u,v,4,['#ffc3c8','#ce476c','#fff2ce','#ed9756'][i%4]);d(u,v,1,'#ffc859');
  }
  for(let j=0;j<17;j++)b(x-18+j*.65,129+j,36-Math.floor(j*1.3),1,j%4?'#e7b881':'#f5d2ab');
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
