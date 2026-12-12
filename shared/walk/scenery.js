import {details} from './street-details.js';
import {shop} from '../../tunis/guests/pressing.js';
import {islandStreet} from './island-art.js';
import {gfLabel} from '../locale/lang.mjs';
import {venueInterior} from '../places/art.js';
import {accents} from './accents.js';
import {landscape} from '../render/landscape.js';

// Integer pixel art. A fixed seed keeps every address stable across visits.
const ink='#191d30',cream='#fff0cf',gold='#ffbb6b',pink='#ff91ab',mint='#00FF68';
export const width=480, height=180;
export function paint(g,city,place,inside=false){
 if(city==='tunis'&&place.id==='eddisco'){shop(g,inside);return null}
 if(city==="tunis"&&place.island)return islandStreet(g,place,inside);
 let passage=null;
 const tn=city==='tunis',k=place.kind;
 const seed=[...place.id].reduce((a,b)=>a*31+b.charCodeAt(0)>>>0,tn?97:131);
 const {box:b,disc:d,line:l,sky,skyline,palm,cable,rail,pavement,rand:r}=landscape(g,seed);
 const pick=a=>a[r(a.length)];
 const blue=tn?'#23527f':'#464459', accent=pick(tn?['#205587','#246c71','#993b53']:['#943e50','#425366','#49726b']);
 const night=k==='club', country=['orchard','field','pine','hill'].includes(k);
 const sea=['water','port','bridge'].includes(k);
 const masonry=tn?['#f7dbb4','#e6b899','#edd0b8','#f8e7ce']:['#bb7e71','#bd9481','#a49298','#d6b291'];
 const shrub=(x,y)=>{
  for(let i=0;i<16;i++)d(x+r(22)-11,y+r(10)-5,2+r(4),pick(['#203949','#355754','#527567','#a2a36f']));
 };
 function tree(x,y,h){
  b(x-2,y-h,5,h,'#473848');b(x+2,y-h,1,h,'#946659');
  for(let i=0;i<6;i++){
   const a=x-16+r(32),v=y-h+r(16);
   l(x,y-h+24,a,v,ink);shrub(a,v);
  }
 }
 function sign(x,y,label,color=cream){
  const w=label.length*6+10;
  b(x-w/2,y,w,15,ink);b(x-w/2,y,w,1,color);
  g.fillStyle=color;g.font='bold 10px monospace';g.textAlign='center';gfLabel(g, label,x,y+11);g.textAlign='start';
 }
 function awning(x,y,w,color){
  for(let i=0;i<w;i+=6){
   b(x+i,y,6,10,i%12?cream:color);b(x+i,y+7,6,4,'#19163142');
   d(x+i+3,y+10,2,i%12?cream:color);
  }
 }
 function door(x,y){
  d(x,y-22,12,cream);b(x-12,y-22,25,22,cream);
  d(x,y-22,10,accent);b(x-10,y-22,21,22,accent);b(x,y-31,1,31,ink);
  for(let i=0;i<5;i++)for(const a of [-7,6])b(x+a,y-22+i*4,2,1,gold);
  b(x-3,y-13,2,3,cream);b(x+3,y-13,2,3,cream);
 }
 function facade(x,y,w,shop=false,label=''){
  const wall=pick(masonry);
  if(!tn&&k==='lane')b(x+4,y-13,12,10,'#714856');
  b(x,y,w,120-y,wall);b(x,y,6,120-y,'#35274448');
  if(!tn&&k!=='blocks'){
   for(let j=0;j<11;j++)b(x+j,y-j,w-2*j,1,'#854958');
   b(x+11,y-16,5,10,'#674457');
  }else{b(x+w-18,y-6,12,7,wall);b(x+w-12,y-18,1,16,ink);b(x+w-16,y-14,10,1,ink)}
  b(x-1,y,w+2,3,cream);b(x,y+3,w,3,'#49345573');
  for(let j=y+10;j<103;j+=22){
   if(shop&&j>74)break;
   for(let a=x+10;a<x+w-10;a+=17){
    b(a-2,j,13,14,blue);b(a,j,9,14,ink);b(a+1,j+1,7,10,night||!r(6)?gold:'#719098');
    b(a+4,j,1,13,ink);b(a-3,j+14,15,2,cream);
    if(k==='blocks'||r(3)===0){
     b(a-4,j+9,17,1,ink);for(let q=0;q<17;q+=4)b(a-4+q,j+9,1,6,ink);
     b(a-5,j+15,19,2,blue);
    }
   }
  }
  b(x,116,w,4,blue);
  if(shop){
   b(x+5,87,w-10,32,ink);
   for(let a=x+8;a<x+w-14;a+=12)b(a,90,10,23,night?'#6d385f':'#996459');
   door(x+Math.floor(w/2),120);awning(x+2,81,w-6,accent);
   sign(x+w/2,65,label|| (tn?'CAFÉ':'KAFE'),night?mint:cream);
  }else door(x+Math.floor(w/2),120);
  if(!tn&&k!=='blocks'){
   for(let a=x+6;a<x+w-8;a+=14){
    b(a,y+2,5,4,'#ebc7aa');b(a,y+6,5,1,'#795460');
   }
  }
  if(tn&&r(4))for(let i=0;i<34;i++)d(x+r(22),y+r(15),r(3)+1,pick(['#315258','#cc5074','#f385a7','#f7acc1']));
 }
 function table(x,y){
  for(const a of [-16,12]){b(x+a,y-13,2,13,ink);b(x+a-3,y-7,9,2,'#b3684b');b(x+a+4,y-6,1,6,ink)}
  b(x,y-10,2,11,ink);b(x-4,y,11,1,ink);b(x-10,y-11,22,3,'#854354');b(x-10,y-12,22,1,cream);
  b(x+2,y-16,4,4,cream);b(x+6,y-15,2,2,cream);
 }
 const skypal=night?['#16182f','#503559','#f07987']:pick(tn?
  [['#4a8ba8','#a1ced0','#ffcf9e'],['#735f87','#ee8c86','#ffdd94']]:
  [['#373854','#b16b80','#ffc18e'],['#49517b','#9691ac','#f4c28c']]);
 sky(width,113,skypal);
 const sx=175+r(120);
 d(sx,38,22,night?cream:'#ffdf9d');
 for(let i=0;i<5;i++)b(sx-23,39+i*4,47,1+i%2,'#cf748777');
 for(let i=0;i<44;i++)b(r(width),10+r(68),3+r(55),1+r(2),'#fff3d638');
 if(country||sea){
  for(let j=0;j<3;j++)for(let x=0;x<width;x+=3){
   const y=65+j*12+Math.sin(x/37+j*3+seed)*9+Math.sin(x/15)*3+r(3);
   b(x,y,3,60,['#747897','#586f82','#41626c'][j]);
  }
 }else{
  skyline(width,112,32,'#886679','#705675',gold);
  skyline(width,118,21,'#4c455f','#36354c',cream);
 }
 pavement(width,120,tn?'#b78374':'#786c80');
 for(let j=0;j<4;j++){
  b(0,128+j*14,width,1,'#392e4544');
  for(let x=j%2*17;x<width;x+=34)b(x,129+j*14,1,13,'#392e453d');
 }
 if(sea){
  b(0,80,width,40,tn?'#277c91':'#465e80');
  for(let i=0;i<400;i++)b(r(width),80+r(39),r(13)+1,1,'#ace4dd6f');
  for(let i=0;i<42;i++)b(sx-18+r(36),81+r(37),9,1,cream);
  for(let i=0;i<4;i++){
   const x=50+i*105+r(46),y=90+r(15);
   b(x,y,22,3,ink);b(x+3,y+3,16,2,accent);b(x+9,y-18,1,18,ink);
   for(let j=0;j<15;j++)b(x+10,y-17+j,1+j*.6,1,cream);
  }
  if(k==='bridge'||k==='port'){
   for(const x of [59,382]){
    b(x,33,6,73,ink);b(x+2,33,2,73,'#776474');
    if(k==='port'){b(x-27,34,88,3,ink);l(x,24,x+58,34,ink);b(x+53,35,1,24,ink);b(x+50,58,7,5,gold)}
   }
   if(k==='bridge'){
    cable(62,35,385,35,35);
    for(let x=70;x<385;x+=12){const a=(x-62)/323;b(x,35+140*a*(1-a),1,40-140*a*(1-a),ink)}
    b(0,75,width,5,ink);b(0,75,width,1,cream);
   }
  }
  rail(width,107);
  for(const x of [24,428])tn?palm(x,121,75):tree(x,121,64);
 }else if(country||k==='park'){
  b(0,96,width,24,'#929252');
  for(let i=0;i<90;i++)b(r(width),97+r(22),r(21)+2,1,'#e7b86e');
  if(k==='hill')for(let j=0;j<4;j++)facade(25+j*58,27+j*15,58);
  for(let x=12;x<width;x+=42+r(35)){
   if(k==='field'){b(x,68,2,51,ink);cable(x,72,x+72,72,9);continue}
   if(k==='pine'){b(x,59,5,60,ink);for(let i=0;i<55;i++)b(x-i*.4,41+i,4+i*.8,1,i%8?'#20484b':'#32625a')}
   else tree(x,117,40+r(42));
   if(k==='orchard')for(let j=0;j<16;j++)d(x-16+r(32),59+r(22),2,tn?'#ffb345':'#de5860');
  }
 }else{
  const close=['lane','market','club','cafe','blocks'].includes(k);
  if(close){
   // Keep a sightline through the block. Individual doors, storeys and shop
   // fronts are address-seeded so neighbouring streets have different rhythms.
   const shops=tn?['LIVRES','ATELIER','TISSUS','DISQUES','ÉPICES']:['KNJIGE','ATELJE','PLOČE','PEKARA','FOTO'];
   const gap=100+r(220),opening=k==='blocks'?24:42+r(40);
   passage={x:Math.round(gap+opening/2)+6,radius:Math.max(9,Math.floor(opening/2)-14)};
   const sections=[[0,gap],[gap+opening,480]];
   for(const [start,end] of sections){
    let x=start;
    while(x<end){
     const left=end-x;
     const w=left<144?left:Math.min(left-68,68+r(46));
     const shop=k!=='blocks'&&(k==='market'||(x===0&&k!=='lane')||r(3)===1);
     let name=shops.splice(r(shops.length),1)[0];
     if(x===0&&night)name=place.name.toUpperCase().slice(0,10);
     if(x===0&&k==='cafe')name=place.id==='mrabet'?'EL MRABET':place.id==='moskva'?'MOSKVA':tn?'CAFÉ':'KAFE';
     if(x===0&&k==='market')name=tn?'SOUK':'PIJACA';
     facade(x,k==='blocks'?4+r(14):13+r(41),w,shop,name);
     x+=w;
    }
   }
   for(let j=0;j<7;j++){
    const w=opening-20+j*3;
    b(gap+10-j,98+j*3,w,3,j%2?'#746172':'#c09787');
    b(gap+10-j,98+j*3,w,1,cream);
   }
   if(k==='lane'&&tn){
    const cx=gap+Math.floor(opening/2);
    b(gap,52,opening,29,'#f1d8b5');
    for(let i=0;i<opening;i++){
     const h=Math.round(14*(1-Math.sin(Math.PI*i/opening)));
     b(gap+i,81,1,h,'#e4bc98');
    }
    b(cx-8,56,16,16,blue);b(cx-2,56,2,16,cream);b(cx-10,72,20,2,cream);
   }else if(k!=='blocks')tree(gap+12,121,40+r(23));
   if(k==='lane'){
    const a=gap-35;
    cable(a,40,a+opening+75,44,12);
    for(let j=0;j<6;j++){
     const t=(j+1)/8,u=a+(opening+75)*t,v=40+4*t+48*t*(1-t);
     b(u,v,11,8+r(8),pick([cream,accent,pink,'#639eaa']));b(u+2,v-1,1,3,ink);
    }
   }
  }else{
   facade(0,16+r(33),82+r(17),k==='avenue',tn?'PRESSE':'ŠTAMPA');
   facade(390,20+r(28),90,k==='avenue');
  }
  if(['tower','clock','gate','ruins','theatre'].includes(k)){
   const wall=tn?'#dbac7b':'#ad7670';
   if(k==='gate'||k==='ruins'){
    b(137,72,206,48,wall);
    for(let x=137;x<343;x+=13)b(x,65,7,9,wall);
    for(let x=143;x<339;x+=11)b(x,79+r(36),8,2,'#69405170');
    d(240,95,24,cream);b(216,95,49,25,cream);d(240,95,21,ink);b(219,95,43,25,ink);
   }else if(k==='theatre'){
    b(145,53,190,67,wall);for(let j=0;j<27;j++)b(145+j*3,53-j,190-j*6,1,cream);
    b(151,60,178,60,ink);for(let x=157;x<330;x+=23){b(x,60,8,60,cream);b(x-2,60,12,5,wall)}
    awning(200,93,78,accent);
   }else{
    b(221,31,38,89,wall);b(221,31,8,89,'#362c4944');b(215,28,50,6,cream);
    b(228,20,24,8,blue);b(239,6,2,14,ink);
    if(k==='clock'){d(240,53,14,ink);d(240,53,12,cream);l(240,53,240,44,ink);l(240,53,248,58,ink)}
    else for(let a=228;a<256;a+=10)b(a,40,6,20,ink);
    door(240,120);
   }
  }
  if(k==='rail'){
   b(0,109,width,8,ink);b(72,73,325,34,accent);b(72,98,325,6,cream);
   for(let i=79;i<390;i+=17)b(i,77,13,17,i%3?ink:'#ffbe80');
   for(const x of [90,177,258,355])d(x,107,5,ink);
  }
  if(k==='square'&&place.id!=='trg'){b(214,104,52,16,blue);b(225,87,30,17,ink);b(235,56,10,32,blue);d(240,55,7,gold)}
  if(!close)for(const x of [97,375])tn?palm(x,121,65):tree(x,121,74);
  cable(0,8,240,17,21);cable(240,17,480,3,17);
  if(close)for(let x=0;x<480;x+=15){const t=x/240%1;d(x,14+4*t*(1-t)*20,2,x%30?gold:pink)}
  if(k==='market')for(let x=33;x<470;x+=64){
   b(x,111,34,12,'#86513f');for(let j=0;j<21;j++)d(x+2+r(31),106+r(6),2,pick([gold,'#d74053','#76ac61']));
  }
 }
 accents({box:b,disc:d,line:l,rand:r},city,place);
 if(!inside&&place.id!=="ekcci")details(g,{box:b,disc:d,line:l,rand:r},city,place,passage);
 if(tn&&place.id==='ekcci'){
  if(inside){
   b(0,0,480,180,'#282535');b(0,115,480,65,'#836051');
   for(let j=0;j<480;j+=21)b(j,115,1,65,'#593f43');
   for(const x of [58,180,300,420]){
    b(x-47,34,94,76,'#c48970');b(x-44,37,88,70,ink);
    b(x-3,0,5,40,gold);d(x,39,7,cream);
    b(x-10,55,20,18,'#56465a');b(x-22,67,44,23,'#56465a');
    for(let i=-17;i<=17;i+=2){
     b(x+i,83-Math.round(Math.abs(i)*.95),2,3,'#dfe9f6');
     b(x+i,77-Math.round(Math.abs(i)*.75),1,2,'#b8b4ce');
    }
    if(x===58){
     for(const side of [-1,1]){d(x+side*6,77,5,pink);d(x+side*6,77,3,ink);l(x,78,x+side*4,88,cream)}
    }else if(x===180){
     d(x,84,6,cream);d(x-2,82,3,ink);d(x+2,82,3,ink);b(x-2,83,5,4,ink);b(x,87,1,2,ink);
    }else if(x===300){
     for(const i of [-8,0,8]){const y=82-Math.abs(i);b(x+i-1,y,3,6,cream);b(x+i,y+6,1,3,cream)}
    }else{d(x,82,6,cream);d(x,82,4,ink)}
    sign(x,113,String(Math.round((x+60)/120)),cream);
    b(x-39,94,78,13,'#ac6654');
    for(let j=-30;j<=30;j+=15){b(x+j-5,95,10,6,ink);b(x+j-2,96,4,3,cream)}
    b(x-29,110,58,23,'#3b3142');b(x-31,109,62,4,gold);
   }
   sign(240,16,'EKCCI   /   LA MARSA',mint);
  }else{
   b(25,30,164,92,'#eed4b1');b(33,38,148,29,ink);sign(107,52,'EKCCI',cream);
   b(48,71,69,40,'#354152');b(130,70,39,52,'#476866');
   for(let j=0;j<3;j++){d(61+j*21,88,8,cream);d(61+j*21,86,7,'#354152')}
   for(const x of [28,182]){b(x-7,108,14,15,'#ba6045');for(let i=0;i<15;i++)d(x+r(22)-11,106-r(27),6,i%2?'#457665':'#72a060')}
  }
  return inside?null:passage;
 }
 if(inside){
  b(0,0,width,130,'#24172c66');
  for(const x of [0,120,240,360,477])b(x,0,5,126,ink);
  for(const y of [0,44,94,120])b(0,y,width,5,ink);
  b(0,0,width,16,'#412f41');b(0,116,width,64,'#664452');
  for(let x=0;x<480;x+=24)b(x,116,1,64,'#32293d');
  for(const x of [60,180,300,420]){
   b(x,12,2,26,ink);d(x,38,9,gold);d(x,39,5,cream);b(x-11,33,24,4,ink);
   table(x,137);
  }
  b(8,64,88,55,ink);
  for(let i=0;i<3;i++){b(10,77+i*13,84,2,'#a77354');for(let x=14;x<89;x+=9)b(x,70+i*13,6,7,pick([cream,accent,gold]))}
  b(0,107,122,31,'#8a5144');b(0,106,122,5,cream);sign(52,49,tn?'THÉ  •  CAFÉ':'KAFA  •  ČAJ');
  venueInterior(g,city,place.id);
 }else{
  for(const x of [9,465]){b(x,53,3,72,ink);b(x-4,51,11,4,ink);b(x-2,55,7,8,cream)}
  if(['cafe','avenue','square','water'].includes(k))for(const x of [65,120,357,414])table(x,131);
  for(let i=0;i<110;i++)b(r(width),172+r(8),r(8)+1,1,'#191b3640');
 }
 return inside?null:passage;
}
