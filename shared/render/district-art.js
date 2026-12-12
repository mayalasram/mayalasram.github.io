import {landscape} from './landscape.js';
import {blitPlate} from './plates.js';

const ink='#1e2133',sun='#ffe4ac';
const skies={
 dawn:['#766583','#e1888b','#ffce91'],morning:['#6299ad','#abd1d2','#ffdcba'],
 afternoon:['#527ba0','#91b3c3','#ffc296'],sunset:['#473f67','#cc7685','#ffbc87'],
 night:['#171933','#343457','#795478']
};

export function panorama(g,city){
 blitPlate(g,'journal:'+city,(p,w,h)=>{
  p.scale(w/256,h/115);
  const art=landscape(p);
  if(city==='tunis')art.coast();else art.concrete();
 });
}

function horizon(art,w,h,time,x){
 const {box,sky,disc,rand,line}=art;
 sky(w,h,skies[time]||skies.sunset);
 const night=time==='night';
 for(let i=0;i<100;i++)box(rand(w),rand(h),1,1,night?'#ffe8ce':'#ffffe255');
 disc(x,23,14,night?'#fff4dc':sun);
 for(let i=0;i<5;i++)box(x-15,24+3*i,31,1,night?'#49507055':'#f4937f88');
 for(let i=0;i<25;i++)box(rand(w),rand(h),rand(29)+3,2,'#ffd6c33a');
 for(let i=0;i<4;i++){
  const a=x-42+i*9,b=9+rand(10);
  line(a,b,a+3,b+2,ink);line(a+3,b+2,a+6,b,ink);
 }
}

export function square(g,time){
 const art=landscape(g),{box,rand,skyline,cable,disc}=art;
 horizon(art,480,64,time,302);
 skyline(480,63,23,'#676078','#574f67','#f7b888');
 skyline(480,64,16,'#39394d','#2c2c43','#ffd49f');
 for(const [x,w,y] of [[-5,93,8],[84,51,16],[372,52,12],[424,59,5]]){
  box(x,y,w,64-y,'#494657');box(x+8,y-4,18,4,ink);
  box(x+12,y-14,1,14,ink);box(x+9,y-7,8,1,ink);
  for(let j=y;j<58;j+=9){
   box(x,j,w,2,'#ad8881');box(x,j+2,w,1,ink);
   for(let a=x+4;a<x+w-5;a+=9)box(a,j+3,6,4,rand(4)?'#28283b':sun);
  }
  for(let a=x;a<x+w;a+=18)box(a,y,3,64-y,'#756876');
 }
 for(let i=0;i<80;i++){
  const x=rand(480);if(x>165&&x<345)continue;
  disc(x,54,rand(6)+3,'#243344');disc(x,51,3,'#374952');
 }
 for(const x of [148,352]){
  box(x,23,2,41,ink);box(x-6,21,14,3,ink);box(x-4,24,10,2,sun);
 }
 cable(0,5,149,27,8);cable(149,26,353,26,13);cable(149,27,353,26,16);cable(353,26,480,7,6);
 box(0,60,480,4,ink);box(0,60,480,1,'#e8ae90');
}

export function tunisDetails(g,district,time){
 const art=landscape(g,district.id.charCodeAt(0)*41+district.id.charCodeAt(2));
 const {box,disc,palm,rand,line,cable}=art;
 if(district.id==='T01'){
  horizon(art,320,58,time,145);
  for(let i=0;i<320;i+=2)box(i,52+Math.sin(i/16)*4-rand(3),2,15,'#64758a');
  box(0,58,320,38,time==='night'?'#254560':'#327e91');
  for(let i=0;i<205;i++)box(rand(320),58+rand(37),3+rand(11),1,'#9ddbd580');
  for(let i=0;i<39;i++)box(132+rand(24),58+rand(37),rand(11)+1,1,sun);
  for(const x of [111,175]){
   box(x,70,14,2,ink);box(x+6,58,1,12,ink);
   for(let i=1;i<11;i++)box(x+7,58+i,Math.ceil(i/2),1,'#fff3d6');
  }
  palm(82,93,55);palm(299,87,64);
  art.rail(320,81);art.pavement(320,96,'#c99583');
  for(let y=107;y<180;y+=14)box(0,y,320,1,'#976e72');
 }else{
  // Keep the individual ruins, harbour, steps and tracks visible.
  for(let i=0;i<25;i++)box(rand(320),rand(17),rand(19)+2,1,'#ffe0ca77');
 }
 for(let i=0;i<300;i++)box(rand(320),99+rand(81),1+rand(6),1,i%3?'#31274720':'#fff2d544');
 cable(0,4,52,30,8);cable(250,26,320,2,10);
 for(const {x,y,w,h,sign} of district.blocks){
  const bottom=y+h,blue=district.id==='T08'?'#595168':'#215181';
  box(x+3,y+4,w,h,'#221b3859');box(x,y,w,h,'#f1dabb');
  box(x,y,5,h,'#c4a6a1');box(x,y,w,3,'#fff3d8');box(x,y+4,w,2,'#ad9295');
  box(x+w-21,y-6,13,6,'#ead2b2');box(x+w-22,y-7,15,2,'#fff1cf');
  for(let a=x+8;a<x+w-10;a+=15){
   box(a,y+9,10,12,blue);box(a+3,y+9,4,12,ink);
   box(a+4,y+10,2,6,time==='night'?sun:'#71a3bb');box(a-1,y+21,12,2,'#a3868a');
   for(let j=0;j<4;j++)box(a,y+10+j*3,3,1,'#679ab4');
  }
  const d=x+w-16;
  disc(d,bottom-12,7,blue);box(d-7,bottom-12,15,12,blue);
  box(d,bottom-18,1,18,ink);box(d+2,bottom-8,2,2,sun);
  if(sign){
   for(let i=0;i<12;i++)box(x+7+i*5,bottom-25,5,6+i%2,i%2?'#bc4b66':'#fff4d4');
   box(x+7,bottom-17,60,12,ink);g.font='bold 8px monospace';g.fillStyle='#ffabc0';g.fillText(sign,x+11,bottom-8);
  }
  for(let i=0;i<42;i++)disc(x+rand(21),y+rand(10)-4,rand(3)+1,['#344e50','#a24268','#e56189','#ffadc0'][rand(4)]);
  line(x,y+2,x+6,y+15,'#53604d');
 }
}
