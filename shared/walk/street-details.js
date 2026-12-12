// Editable street furniture and venue details. Nothing here creates a quest.
export function details(g,art,city,p,gap){
 const {box:b,disc:d,line:l,rand:r}=art;
 const tn=city==='tunis',ink='#171b2a',paper='#fff0cb',wood='#855254',red='#bd5362',blue=tn?'#28649c':'#5d6381';
 const {id,kind:k}=p;
 const x=gap?.x<240?376:76,accent=[red,blue,'#307669','#ae613c'][r(4)];
 function sign(u,v,label,c=paper){
  const w=label.length*6+10;
  b(u,v,w,15,ink);b(u,v+15,w,2,c);g.font='bold 10px monospace';g.fillStyle=c;g.fillText(label,u+5,v+11);
 }
 function bike(a,y){
  for(const i of [a,a+20]){d(i,y,8,ink);d(i,y,6,'#a59c8f');d(i,y,4,'#66606b')}
  l(a,y,a+7,y-10,paper);l(a,y,a+11,y,paper);l(a+7,y-10,a+11,y,paper);
  l(a+11,y,a+17,y-10,paper);l(a+7,y-10,a+17,y-10,paper);l(a+20,y,a+16,y-16,paper);
  b(a+14,y-16,7,2,ink);b(a+3,y-13,7,2,ink);
 }
 function bench(u){
  b(u,101,51,10,wood);b(u,113,51,4,ink);
  for(const j of [4,43])b(u+j,108,3,16,ink);
  for(let j=0;j<4;j++)b(u,101+3*j,51,1,'#dfac7e');
 }
 function flowers(u,y){
  b(u-13,y,27,9,wood);b(u-15,y,30,3,ink);
  for(let j=0;j<20;j++)d(u-12+r(25),y-r(9),2+r(2),j%3?'#315749':j%2?'#f37990':paper);
 }
 function stall(u,y){
  b(u,y,62,123-y,ink);b(u+3,y+3,56,117-y,'#344252');
  for(let a=0;a<7;a++)b(u+a*9,y-1,9,8,a%2?paper:accent);
  for(let a=0;a<6;a++){b(u+5+a*9,y+14,6,10,[red,paper,'#deae63'][r(3)]);b(u+5+a*9,y+18,6,2,ink)}
  b(u-2,y+25,66,4,wood);b(u+4,y+30,54,6,accent);
 }
 if(k==='water'||k==='port'||k==='bridge'){
  bench(x+14);bike(416-x/2,118);
  for(const u of [28,444]){b(u,94,5,30,ink);d(u+2,97,10,red);d(u+2,97,6,blue);b(u-1,87,6,4,paper);b(u-1,103,6,4,paper)}
  if(id==='lif'){
   b(20,52,97,71,paper);b(17,50,103,6,blue);b(30,77,76,46,ink);
   sign(25,58,'BARBERIANERA');for(let j=0;j<10;j++)b(110,75+j*4,6,4,j%2?red:paper);
   d(58,92,11,'#667999');b(68,85,23,23,'#ac5661');
  }
  if(id==='marsa'||id==='bay'||id==='ada'||id==='quay'){
   for(const u of [101,374]){
    b(u,66,3,55,ink);
    for(let a=0;a<34;a++)b(u-a,58+a*.54,2*a+1,2,a%9<4?paper:accent);
   }
  }
 }else if(['park','pine','hill','field','orchard'].includes(k)){
  bench(x);bike(x+66,117);
  if(k==='field'||k==='orchard'){
   for(let j=0;j<5;j++){
    const a=295+j*22;b(a,110,20,13,wood);b(a,113,20,2,'#e6ae72');
    for(let t=0;t<8;t++)d(a+3+r(15),109-r(6),2,tn?'#fd963b':'#b73d61');
   }
  }else flowers(425,116);
 }else if(k==='gate'||k==='ruins'){
  for(const u of [138,299]){
   for(let y=66;y<120;y+=8)for(let a=0;a<4;a++)b(u+a*10+(y%16<8?3:0),y,9,7,'#80534a55');
   b(u,58,41,5,'#ae7861');for(let j=0;j<4;j++)b(u+j*11,50,7,8,tn?'#e4b079':'#9f7464');
  }
  if(id==='car')for(const a of [111,141,322,355]){
   const top=44+r(40);b(a,top,13,120-top,paper);b(a-5,top-6,23,7,'#d9ad86');b(a+6,top,2,120-top,'#b38468');
  }
  flowers(63,118);flowers(411,118);
 }else if(k==='rail'){
  b(102,59,3,65,ink);b(98,44,12,29,ink);d(104,51,4,red);d(104,65,4,'#32c96a');
  for(let j=0;j<50;j++)b(j*10,119,6,2,paper);
  b(378,74,3,49,ink);sign(351,62,p.name.slice(0,15));
 }else if(k==='club'||id==='studio'){
  const label={dimm:'DIMM',drugstore:'DRUGSTORE',studio:'STUDIO'}[id]||'LIVE';
  sign(x-3,52,label,'#ff8ace');
  for(let a=0;a<3;a++){
   b(x+5+a*16,92,15,25,ink);d(x+12+a*16,107,6,blue);d(x+12+a*16,107,3,ink);d(x+12+a*16,97,2,paper);
  }
 }else if(k==='cafe'||k==='market'){
  for(const u of [50,407])flowers(u,79);
  if(id==='hafsia'){
   sign(36,58,'THE GOOD TONE','#f8f5ff');sign(36,75,'STUDIO','#00ff68');
  }else bike(x+17,117);
 }else if(k==='lane'){
  for(let j=0;j<3;j++)flowers(25+j*26,69);
  bike(x,117);
 }else{
  if(k==='square'||k==='avenue')stall(x,82);
  else bench(x);
  flowers(450,118);
  if(id==='manar'){sign(300,62,'EL PADRE DEL PLUMA','#00ff68');for(const a of [323,369]){d(a,101,16,ink);d(a,101,7,red);d(a,101,2,paper)}}
 }
}
