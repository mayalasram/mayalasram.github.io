import {drawPose} from '../../shared/characters/sprites.js?v=duet2';
import {bambooShop} from '../../shared/places/art.js?v=locker1';

export function scene(canvas,id){
 const shop=id==='gigi',g=canvas.getContext('2d');
 const bg=document.createElement('canvas');
 bg.width=canvas.width=480;bg.height=canvas.height=200;
 const b=bg.getContext('2d');
 function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 if(shop)bambooShop(b);
 else{
  box(b,0,0,480,200,'#191726');
  for(let i=0;i<480;i+=12){
   const y=38+(i*73%55);
   box(b,i,y,11,134,'#343451');
   for(let j=y+6;j<145;j+=10)box(b,i+3,j,4,4,(j+i)%3?'#756782':'#ffc292');
  }
  for(const x of [16,382]){
   box(b,x,22,82,145,'#12151d');
   for(const [y,r] of [[54,20],[116,34]])for(const [dr,color] of [[0,'#686780'],[3,'#2c293b'],[14,'#11131c']]){
    b.fillStyle=color;b.beginPath();b.arc(x+41,y,r-dr,0,7);b.fill();
   }
  }
  b.fillStyle='#00ff68';b.font='bold 16px monospace';b.fillText('EL MANAR   /   120',137,21);
 }
 return (t,pose)=>{
  g.drawImage(bg,0,0);
  const f=Math.floor(t/210)%4;
  drawPose(g,'npc:'+id,pose,f,shop?191:185,shop?40:41,shop?6:7);
  if(shop)return;
  box(g,0,135,480,65,'#151826');box(g,0,135,480,4,'#9994ae');
  for(const x of [94,385]){
   for(const r of [64,58,48,40,19]){
    g.fillStyle=r===19?(x===94?'#32c96a':'#ff84b1'):r%8?'#36354b':'#090c14';
    g.beginPath();g.ellipse(x,170,r,r*.4,0,0,7);g.fill();
   }
   box(g,x+Math.cos(t/380)*43,168+Math.sin(t/380)*17,5,4,'white');
  }
  for(let i=0;i<16;i++)for(let j=0;j<4+3*Math.sin(t/185+i*.73);j++)
   box(g,180+8*i,186-j*6,5,4,j<5?'#00ff68':'#ff926f');
 };
}
