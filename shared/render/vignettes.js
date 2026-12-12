import {landscape} from './landscape.js';

// Decorative stills for existing tasks. No dialogue, scoring or input handled here.
export function vignette(scene){
 const c=document.createElement('canvas');c.width=400;c.height=80;
 c.setAttribute('aria-hidden','true');
 c.style.cssText='width:100%;max-width:680px;height:auto;display:block;image-rendering:pixelated;margin:8px auto;touch-action:pan-y';
 const {box:b,disc:d,line:l,sky,skyline,cable,rand:r,palm}=landscape(c.getContext('2d'));
 const ink='#17192b',paper='#ffe8c5',pink='#ff97ab',green='#00ff68';
 const island=scene==='flower',coast=scene==='tunis-mix'||island,shop=scene==='kiosk';
 sky(400,65,coast?['#606e99','#ed8e82','#ffdc9d']:['#252442','#8c5474','#ed9a80']);
 d(306,28,17,paper);
 if(coast){
  b(0,45,400,30,'#29647c');
  for(let i=0;i<140;i++)b(r(400),45+r(20),r(14)+2,1,'#8ccfc8');
  for(let i=0;i<24;i++)b(292+r(25),45+r(17),8,1,paper);
  palm(51,68,41);palm(365,69,50);
 }else{
  skyline(400,65,33,'#59465b','#38394e','#ffb780');
  skyline(400,69,17,'#2a2b41',ink,paper);
  cable(0,5,221,15,15);cable(221,15,400,2,13);
 }
 b(0,65,400,15,ink);b(0,65,400,2,'#af7374');
 if(island){
  b(95,13,176,52,'#eee0c3');b(93,10,180,5,paper);
  for(let x=115;x<267;x+=42){d(x,40,13,'#254f7b');b(x-13,40,27,25,'#254f7b')}
  for(let i=0;i<55;i++)d(85+r(66),6+r(20),r(4)+1,i%2?'#ac4564':pink);
  l(168,74,234,57,'#71b589');
  for(let i=0;i<6;i++)d(233+Math.sin(i*1.047)*6,57+Math.cos(i*1.047)*6,4,paper);
  d(233,57,3,'#f8ae65');
 }else if(shop){
  b(88,9,181,60,ink);b(97,15,162,47,'#80504c');
  for(let x=83;x<277;x+=12)b(x,6,12,15,x%24===11?pink:paper);
  for(let x=102;x<256;x+=17){b(x,31,12,15,'#d0a46c');b(x+2,33,8,7,ink)}
  for(let i=0;i<96;i++)d(94+r(164),53+r(11),3,['#bd435e','#fcb477','#708e62'][i%3]);
  b(91,63,176,5,'#d39164');
 }else{
  const echo=scene==='tone';
  b(73,32,200,39,ink);b(77,35,192,31,'#393348');
  for(let x=83;x<260;x+=12){
   b(x,38,8,23,ink);
   if(!echo)b(x,42+r(14),8,3,coast?pink:green);
  }
  for(const x of [28,327]){
   b(x,22,38,45,ink);d(x+19,49,14,'#4c4154');d(x+19,49,9,ink);d(x+19,49,4,paper);
   d(x+19,30,4,'#99737a');
  }
  for(let i=0;i<184;i++)b(80+i,49+Math.sin(i/5)*(echo?11*Math.exp(-i/55):5),1,2,echo?green:paper);
 }
 return c;
}
