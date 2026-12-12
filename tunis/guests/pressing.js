// Fictional practice cuts. No artist recording is fetched or sampled.
export const cuts=[
 {bpm:124,bells:2,color:'#fa80ad'},
 {bpm:128,bells:2,color:'#00ff68'},
 {bpm:128,bells:3,color:'#ffc165'},
 {bpm:124,bells:3,color:'#84caff'}
];
export const prize='ryder-vinyl';
export function press(items,brief,cut){
 if(!brief||!cut||brief.bpm!==cut.bpm||brief.bells!==cut.bells)return false;
 if(!items.includes(prize))items.push(prize);
 return true;
}
export function shop(g,inside){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const dark='#161527',cream='#ffe8be',mint='#32C96A';
 rect(0,0,480,180,inside?dark:'#755582');
 rect(0,118,480,62,inside?'#58404d':'#37374e');
 for(let x=0;x<480;x+=48){
  rect(x,10,44,108,'#ba7961');rect(x+4,18,36,92,dark);
  for(let y=22;y<110;y+=24){
   rect(x+5,y,34,19,'#544064');
   for(let i=0;i<10;i++)rect(x+8+i*3,y+4+i%3,2,14-i%3,cuts[(x/48+y+i)%4].color);
  }
 }
 for(let y=121;y<180;y+=11)rect(0,y,480,1,'#251d31');
 if(!inside){
  for(const x of [0,390]){rect(x,0,90,118,cream);rect(x+14,30,62,88,'#29555a');for(let y=32;y<115;y+=5)rect(x+15,y,60,2,mint)}
  rect(195,34,90,84,dark);rect(202,43,76,75,'#653c64');
  rect(0,128,480,5,cream);
 }else{
  rect(134,30,212,79,dark);
  for(const x of [55,425]){rect(x-29,65,58,51,dark);disc(x,90,21,'#534962');disc(x,90,10,cream)}
 }
 rect(115,3,250,26,dark);rect(115,29,250,2,mint);
 g.fillStyle=cream;g.font='bold 16px monospace';g.fillText('EDDISCO  /  TUNIS',157,22);
 for(let i=0;i<6;i++){
  const x=[93,124,155,299,330,361][i];rect(x,81,28,30,cuts[i%4].color);disc(x+14,95,12,dark);disc(x+14,95,4,cream);
  rect(x,108,29,12,'#ad6348');
 }
}
