// Shared pixel landscapes. No DOM or game state. Draw only into the supplied canvas.
export function landscape(g,seed=72){
const ink='#171b28',mint='#00FF68',green='#32C96A',cream='#fff2d5',rose='#ff99ae';
const rand=n=>Math.floor(((seed=(1664525*seed+1013904223)>>>0)/4294967296)*n);
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,X,Y,c){
 const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
}
function disc(x,y,r,c){
 for(let j=-r;j<=r;j++){const d=Math.floor(Math.sqrt(r*r-j*j));box(x-d,y+j,2*d+1,1,c)}
}
function sky(w,h,colors){
 const grad=g.createLinearGradient(0,0,0,h);
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
 box(0,0,w,h,grad);
 for(let i=0;i<130;i++)box(rand(w),rand(h),rand(15)+1,1,'#ffdfdc12');
}
function cable(x,y,X,Y,sag,c=ink){
 for(let i=x;i<=X;i++){
  const t=(i-x)/(X-x);
  box(i,y+(Y-y)*t+4*t*(1-t)*sag,1,1,c);
 }
}
function skyline(w,base,height,tone,side,light){
 for(let x=-3;x<w;){
  const size=10+rand(22),y=base-8-rand(height);
  box(x,y,size,base-y,tone);box(x,y,4,base-y,side);
  box(x+3,y-3,7,3,tone);if(rand(3)===0)box(x+5,y-10,1,10,tone);
  for(let a=x+6;a<x+size-2;a+=5)for(let b=y+4;b<base-3;b+=5)
   box(a,b,3,2,rand(7)===0?light:side);
  x+=size+rand(3);
 }
}
function pavement(w,y,tone){
 box(0,y,w,120,tone);box(0,y,w,2,'#ffe8d383');
 for(let i=0;i<180;i++)box(rand(w),y+2+rand(47),1+rand(7),1,'#171c3028');
 for(let x=-50;x<w+80;x+=36)line(x,y,x+(x-w/2)*.25,y+50,'#25253c56');
}
function rail(w,y){
 for(let x=1;x<w;x+=17)box(x,y,2,15,ink);
 box(0,y,w,2,ink);box(0,y+6,w,1,ink);box(0,y-1,w,1,'#cabaac');
}
function palm(x,y,h){
 for(let j=0;j<h;j++)box(x+Math.sin(j/h*2)*3,y-j,4,1,j%5?'#584352':'#a66f5d');
 for(let i=-3;i<=3;i++){
  for(let k=0;k<23;k++){
   const xx=x+3+i*k*.44,yy=y-h-k*(1.6-Math.abs(i)*.23)+k*k*.061;
   box(xx,yy,3,k%3?4:7,i%2?'#225657':'#36706a');
  }
 }
}
function house(x,y,w){
 box(x,y,w,81-y,'#f6e2c4');box(x,y,5,81-y,'#c7acac');
 box(x-2,y,w+4,3,'#fff2d9');box(x,y+4,w,2,'#b1a4ab');
 const blue='#275587';
 for(let a=x+8;a<x+w-6;a+=13){
  box(a,y+10,8,14,blue);box(a+3,y+10,1,14,'#6a9db6');
  box(a-1,y+24,10,2,'#a99da8');
 }
 disc(x+15,66,8,blue);box(x+7,66,17,16,blue);box(x+15,59,1,23,'#202f5d');
 for(let i=0;i<4;i++){box(x+10,65+i*4,1,1,cream);box(x+20,65+i*4,1,1,cream)}
}
function coast(){
 sky(256,64,['#649bb1','#afd3d1','#ffceaf']);disc(160,33,13,'#fff0c5');
 for(let i=0;i<25;i++)box(rand(256),13+rand(26),rand(24)+3,2,'#fff5e798');
 for(let i=0;i<95;i++)box(i*3,57-4*Math.sin(i/5)-rand(4),3,15,'#668999');
 box(0,58,256,31,'#337e93');
 for(let i=0;i<130;i++)box(rand(256),58+rand(26),3+rand(11),1,'#83ccc6');
 for(let i=0;i<18;i++)box(147+rand(24),58+rand(24),8,1,cream);
 house(-13,29,53);house(33,44,37);house(210,25,57);
 for(let i=0;i<55;i++)disc(204+rand(48),30+rand(12),rand(3)+1,['#934c70','#d75b83','#fc9cb1','#436059'][rand(4)]);
 palm(80,86,44);palm(239,85,55);
 rail(256,76);pavement(256,88,'#c79987');
 box(0,110,256,5,'#836575');box(0,111,256,1,'#f3c298');
}
function concrete(){
 sky(256,83,['#464966','#b38383','#f7b079']);disc(153,34,17,'#ffd599');
 skyline(256,85,36,'#6b6170','#594f62','#f4ae7d');
 // The twin towers and their skybridge.
 for(const [x,w] of [[82,24],[112,15]]){
  box(x,20,w,63,'#393849');box(x+3,20,w-3,63,'#837573');
  for(let y=24;y<80;y+=4)for(let j=x+5;j<x+w-1;j+=4)box(j,y,3,2,rand(8)?'#434251':'#ffc88c');
 }
 box(84,16,43,6,'#514d59');box(86,17,39,1,'#c59b81');
 box(110,11,19,6,'#4b4555');box(114,9,11,2,'#a77f73');box(119,3,1,6,ink);
 for(const [x,y,w] of [[-6,24,61],[191,15,70]]){
  box(x,y,w,75,'#4b4959');
  for(let b=y+3;b<85;b+=10){
   box(x,b,w,2,'#a08c84');
   for(let a=x+3;a<x+w-6;a+=10)box(a,b+3,7,5,rand(6)?'#303046':'#f4ae71');
  }
  for(let a=x;a<x+w;a+=20)box(a,y,3,70,'#797078');
 }
 for(let i=0;i<57;i++)disc(rand(256),72+rand(12),3+rand(6),'#303947');
 box(0,84,256,10,ink);pavement(256,92,'#716875');
 for(const x of [57,182]){
  box(x,39,2,55,ink);box(x-5,37,12,2,ink);box(x-4,39,4,2,cream);
 }
 cable(0,30,58,42,3);cable(58,42,183,42,10);cable(58,37,183,37,8);cable(183,42,256,24,6);
 box(0,111,256,4,'#343746');box(0,111,256,1,'#b29b89');
}

return {box,disc,line,cable,palm,sky,skyline,pavement,rail,coast,concrete,rand};
}
