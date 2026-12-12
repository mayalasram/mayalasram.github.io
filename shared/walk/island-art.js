import {courts,courtyard} from './menzel.js';
import {landscape} from '../render/landscape.js';
import {flowerShop,bambooShop} from '../places/art.js?v=locker1';

// Original impressions. Shop interiors reuse the island quest art.
export function islandStreet(g,p,inside){
 const id=p.id;
 if(inside&&courts.includes(id)){courtyard(g,id);return null}
 if(inside&&id==='bourgo'){flowerShop(g);return null}
 if(inside&&id==='tezdaine'){bambooShop(g);return null}
 const seed=[...id].reduce((n,c)=>n*31+c.charCodeAt(0)>>>0,429);
 const {box:b,line:l,disc:d,sky,palm,pavement,cable,rand:r}=landscape(g,seed);
 const white='#fff1d8',shadow='#d3b9a5',blue='#206299',ink='#18243b',tile='#48bfc3',pink='#eb578d',clay='#bd573c',wood='#74433e',sand='#f1be77';
 const shore=['ajim','sidi-mahrez','aghir','kantara'].includes(id);
 const dusk=['ajim','sidi-mahrez','guellala','houmt'].includes(id);
 sky(480,110,dusk?['#151936','#56397b','#eb8292']:['#4b9dd0','#9fe1e4','#ffe5bf']);
 const sun=140+r(210);d(sun,dusk?49:29,17,'#fff2ad');
 for(let i=0;i<22;i++)b(r(480),8+r(45),12+r(65),1,'#fff3e163');
 function sign(x,y,text){
  const w=text.length*6+14;b(x-w/2,y,w,17,ink);b(x-w/2,y+16,w,2,'#32C96A');
  g.fillStyle=white;g.font='bold 10px monospace';g.fillText(text,x-w/2+7,y+12);
 }
 function planter(x,y,size=8){
  d(x,y-size,size,clay);b(x-size+1,y-size*2,size*2-2,3,wood);
  b(x-size+2,y-3,size*2-4,3,wood);b(x-size/2,y-1.5*size,2,size, sand);
 }
 function vine(x,y){
  for(let i=0;i<80;i++){
   const u=x+r(34)-17,v=y+r(16)+Math.abs(u-x)*.52;
   d(u,v,2+r(3),['#316656','#4a8757',pink,'#af3569'][r(4)]);
  }
 }
 function arch(x,y,w,h,c){
  d(x,y,w,c);b(x-w,y,2*w+1,h,c);
 }
 function house(x,w,y,dome=false){
  if(dome){d(x+w*.5,y,Math.floor(w*.32),white);b(x+w*.5-2,y-w*.32-4,4,6,shadow)}
  b(x,y,w,124-y,white);b(x,y,7,124-y,shadow);b(x-2,y,w+4,4,shadow);b(x-2,y-2,w+4,3,white);
  b(x,117,w,7,shadow);
  const m=x+w/2;
  arch(m,91,14,32,shadow);arch(m,91,11,32,blue);
  b(m,81,1,42,ink);b(m+3,100,2,2,sand);
  for(let j=0;j<6;j++){b(m-7,91+j*5,1,1,white);b(m+7,91+j*5,1,1,white)}
  for(const u of [x+11,x+w-25]){
   b(u,73,13,20,blue);b(u+1,75,11,15,ink);
   for(let j=1;j<13;j+=3)b(u+j,73,1,19,tile);
   b(u-2,92,17,3,shadow);
  }
  for(let i=0;i<44;i++)b(x+r(w),y+4+r(112-y),2,1,'#93665d22');
 }
 function awning(x,y,w,c){
  b(x,y,3,123-y,wood);b(x+w-3,y,3,123-y,wood);
  for(let a=0;a<w;a+=8){b(x+a,y,8,12,a%16?white:c);b(x+a,y+11,8,4,ink+'66')}
 }
 function boat(x,y,w){
  b(x,y,w,5,ink);b(x+4,y+5,w-8,3,clay);b(x+w/2,y-25,1,25,ink);
  for(let k=0;k<21;k++)b(x+w/2+2,y-24+k,k*.7+1,1,white);
  b(x+5,y+10,w,1,'#ffeddca0');
 }
 pavement(480,119,shore?'#c99776':'#bd8973');
 for(let i=0;i<3;i++)b(0,126+18*i,480,1,'#61394948');
 if(shore){
  b(0,72,480,47,'#26849b');b(0,73,480,2,tile);
  for(let i=0;i<480;i++){const x=r(480);b(x,74+r(45),1+r(13),1,Math.abs(x-sun)<22?white:'#b8fff064')}
  for(let x=14;x<470;x+=70)if(r(2))boat(x,83+r(17),33);
  if(id==='ajim'){
   b(90,88,270,15,ink);b(105,103,236,5,clay);b(119,61,212,27,white);
   b(125,77,200,4,blue);b(245,44,65,18,white);
   for(let x=129;x<323;x+=17)b(x,66,11,7,blue);
   for(let x=250;x<305;x+=12)b(x,48,8,10,ink);
   b(276,24,2,20,ink);b(278,24,15,8,clay);sign(171,44,'AJIM / BAC');
   for(const x of [50,391,430]){b(x,94,10,29,wood);b(x,94,10,4,white)}
  }else if(id==='kantara'){
   for(let i=0;i<49;i++){
    b(233-3*i,72+i,14+6*i,1,ink);b(235-2.5*i,72+i,10+5*i,1,'#92867d');
    if(i%8<5)b(239,72+i,2,1,white);
    if(i%9===0)for(const side of [-1,1]){const x=240+side*(7+i*2.65);b(x,66+i,3,7,ink);b(x,65+i,3,3,sand)}
   }
   sign(69,90,'EL KANTARA');
  }else{
   const flags=id==='aghir';
   if(flags){
    for(let x=35;x<470;x+=65){b(x,42,2,81,wood);for(let i=0;i<19;i++)b(x+i+2,42,1,19-i,i%6?clay:sand)}
    for(let i=0;i<20;i++)b(i*24,112,23,9,wood);
   }else{
    cable(0,15,480,15,42,ink);
    for(let x=15;x<476;x+=24)d(x,18+168*x/480*(1-x/480),3,white);
    for(const x of [50,96,325,370]){b(x,102,34,4,wood);b(x+15,106,4,17,wood);b(x+6,96,4,6,white)}
   }
   for(const x of [89,394]){b(x,61,3,61,wood);for(let i=0;i<23;i++)b(x-1.7*i,49+i,3+3.4*i,1,i%4?sand:wood)}
   palm(16,121,82);palm(455,121,65);
  }
 }else{
  b(0,85,480,36,sand);
  for(let x=0;x<480;x+=21){b(x,75+r(10),24,30,shadow);d(x+9,75,8,white)}
  if(id==='airport'){
   b(0,86,480,35,'#595263');for(let x=0;x<480;x+=32)b(x,103,19,2,white);
   b(34,42,19,72,white);b(25,29,37,18,blue);b(20,26,47,4,ink);
   for(let x=27;x<60;x+=8)b(x,31,6,9,tile);
   b(43,11,2,17,ink);d(44,10,2,pink);
   b(97,60,211,44,white);b(92,58,220,6,blue);
   for(let x=103;x<298;x+=14)b(x,73,11,29,ink);
   sign(204,46,'DJERBA / DJE');
   for(let x=0;x<70;x++){b(337+x,34-x*.12,1,5,white);if(x<18)b(337+x,15+x,1,19-x,clay)}
   l(364,31,342,12,white);l(373,32,351,54,white);
  }else if(id==='mellita'){
   house(48,124,51,true);
   for(const x of [207,275,348,422]){
    b(x,78,8,45,wood);for(let i=0;i<47;i++)d(x+r(49)-22,59+r(26),6,['#3a584d','#749256','#456956'][r(3)]);
    planter(x+13,123);
   }
  }else{
   house(-18,140,40,id!=='bourgo');house(123,108,57);house(232,116,44,id==='guellala');house(349,137,51);
   if(id==='houmt'||id==='midoun'){
    const spices=id==='midoun';
    for(const x of [14,164,315]){
     awning(x,64,136,spices?clay:blue);b(x,110,136,14,wood);
     for(let j=0;j<7;j++){
      const u=x+10+j*19;
      if(spices){d(u,108,8,[clay,'#e29a2d','#7d3839','#718947'][r(4)]);b(u-8,108,16,5,sand)}
      else{b(u-6,80,13,27,[blue,pink,wood,tile][r(4)]);b(u-6,97,13,3,white)}
     }
    }
    sign(230,40,spices?'MIDOUN':'HOUMT SOUK');
   }else if(id==='erriadh'){
    // The three invented fragments correspond to the original island quest.
    for(const x of [66,228,404]){d(x,84,34,tile);d(x,84,31,ink)}
    arch(66,78,16,27,blue);b(65,64,2,41,white);b(58,87,4,4,sand);
    for(let i=0;i<7;i++){
     const x=210+5*i,y=103-6*i;
     l(x,y,x+7,y-8,sand);l(x,y,x-11,y-6,tile);l(x,y,x+9,y+4,tile);
     d(x-10,y-7,4,'#a8ca7a');d(x+10,y+4,3,'#72a589');
    }
    for(let i=0;i<19;i++)b(404-i,103-i,2*i+1,1,pink);
    d(395,81,10,pink);d(413,81,10,pink);
    sign(220,37,'ERRIADH');
   }else if(id==='guellala'){
    for(const x of [6,158,322]){
     b(x,91,135,4,wood);b(x,113,135,7,wood);
     for(let i=0;i<6;i++){planter(x+12+i*22,91,5+r(6));planter(x+12+i*22,114,6+r(5))}
    }
    sign(223,42,'GUELLALA');
   }else if(id==='temlel'){
    cable(0,18,480,25,27);for(let x=29;x<449;x+=37)b(x,22+100*x/480*(1-x/480),17,16+r(15),[tile,pink,sand,white][r(4)]);
    b(146,87,21,36,clay);b(148,91,17,4,ink);sign(158,66,'POSTE');
   }else{
    const flower=id==='bourgo';
    b(91,34,298,89,white);b(102,67,276,56,ink);awning(96,55,288,flower?'#367e64':wood);
    sign(240,33,flower?'HANDS & PLANTS / BOURGO':'COTÉ BAMBOO / TEZDAYIN');
    for(const x of [120,151,186,294,330,363]){
     if(flower){planter(x,121,10);vine(x,83)}
     else{b(x-10,89,22,20,sand);b(x-12,105,26,5,wood);for(const a of [-9,8])b(x+a,110,3,12,sand);for(let u=0;u<5;u++)b(x-8+4*u,90,2,13,wood)}
    }
   }
   vine(70,29);vine(417,41);
  }
  palm(12,122,68);palm(459,122,80);
 }
 for(let j=0;j<140;j++)b(r(480),131+r(47),2+r(6),1,'#fff1ce39');
 return null;
}
