import {landscape} from '../render/landscape.js';
export const courts=['houmt','midoun','mellita','temlel','erriadh','guellala'];
export function courtyard(g,id){
 const n=courts.indexOf(id),{box:b,disc:d,line:l,sky,palm}=landscape(g,22+n);
 const glaze=['#157198','#288876','#827943','#a64856','#703991','#be633d'][n],white='#fff1cf',shade='#c9a892',ink='#28263f';
 sky(480,96,['#4f97bf','#bbe5da','#ffcfab']);palm(380,84,79);
 b(0,94,480,86,'#eac19a');
 for(let x=-90;x<600;x+=32)l(240+(x-240)*.46,98,x,180,shade);
 for(let y=100;y<180;y+=12)b(0,y,480,1,shade);
 for(let i=0;i<5;i++){
  const x=i*96;
  d(x+48,52,35,white);b(x,42,96,64,white);b(x,39,96,4,glaze);
  d(x+48,79,29,shade);b(x+19,79,58,27,shade);
  d(x+48,80,19,glaze);b(x+29,80,38,26,glaze);
  for(let u=32;u<67;u+=6)b(x+u,74,1,32,ink);
  d(x+43,89,2,'#ffd86a');d(x+54,89,2,'#ffd86a');
  b(x+6,56,6,11,ink);b(x+7,58,4,7,'#ffc75a');
  if(n===4||n===0)for(let j=0;j<9;j++)d(x+48+Math.round(23*Math.cos(j*.39)),78-Math.round(23*Math.sin(j*.39)),2,j%2?ink:'#fb659b');
 }
 for(const x of [32,429]){
  b(x,70,7,60,'#805343');
  for(let j=0;j<24;j++){
   const u=x+Math.sin(j*4)*25,v=62+Math.cos(j*7)*17;
   d(u,v,12,j%2?'#506745':'#8c9c55');d(u,v,2,n===2?ink:'#fe80a3');
  }
 }
 for(let j=0;j<6;j++){
  const x=77+j*13,h=4+(j+n)%4;
  d(x,114,h,n===5?'#cd562d':glaze);b(x-3,107-h,6,7,'#b85335');
 }
 b(304,106,85,14,glaze);b(299,103,95,6,white);
 for(let i=0;i<9;i++)b(306+i*9,104,5,3,glaze);
 if(n===3||n===1){b(165,44,135,2,ink);for(let i=0;i<5;i++)b(170+i*25,46,18,14+i%3*5,i%2?white:glaze)}
}
export function evening(g,id,t){
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 if(['houmt','ajim','sidi-mahrez','guellala'].includes(id)){
  for(let i=0;i<26;i++)b(i*73%480,i*17%22,1,1,Math.sin(t/650+i)>0?'#fffac8':'#ffffff66');
  for(let i=0;i<17;i++)b(i*29,27+7*Math.sin(i*.8),3,4,i%3?'#ffe088':'#fc76ab');
 }
 if(id==='ajim'||id==='aghir'){
  const x=50+Math.sin(t/5400)*28,y=84+Math.sin(t/530)*2;
  b(x,y,43,4,'#213147');b(x+4,y+4,35,3,'#b95d39');b(x+14,y-6,12,6,'#fff0b2');
  b(x+21,y-21,2,18,'#192633');
  for(let i=0;i<8;i++)b(x+30+i*3,y-10+i*2,2,11-i,'#faf3c6');
  b(x+5,y-9,4,5,'#daa574');b(x+4,y-5,6,5,'#287283');
 }
 if(id==='mellita'){
  for(const x of [31,145,401]){
   b(x,89,6,34,'#624442');
   for(let i=0;i<65;i++){
    const u=x+Math.sin(i*3.9)*25+Math.sin(t/800+i*.12)*2,v=83+Math.cos(i*8)*15;
    b(u,v,8,7,i%2?'#536843':'#8ba154');if(i%4===0)b(u,v,2,3,'#383340');
   }
  }
 }
}
