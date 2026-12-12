import {paint} from '../walk/scenery.js?v=crate1';
import {createActor} from '../characters/sprites.js';

// Route distance keeps neighbouring doors connected, including at junctions.
export function blockStops(data,id){
 const queue=[id];
 for(const key of queue){
  if(queue.length>=6)break;
  for(const line of data.places.get(key).lines){
   const i=line.stops.indexOf(key);
   for(const next of [line.stops[i-1],line.stops[i+1]])
    if(next&&!queue.includes(next))queue.push(next);
  }
 }
 return queue.slice(0,6).map((key,i)=>({street:key,label:data.places.get(key).name,
  x:[480,160,800][i%3],y:i<3?195:365}));
}

export function paintBlock(g,theme,stops,data){
 const tn=theme==='tunis',ink='#141721',cream='#fff0cf';
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 box(0,0,960,560,tn?'#bb9881':'#818991');
 for(let i=0;i<960;i+=20)for(let j=0;j<560;j+=15)
  box(i+(j%2)*10,j,19,14,'#ffffff21');
 for(const x of [320,640])box(x-28,0,56,560,'#494951');
 box(0,240,960,80,'#363742');
 for(let x=0;x<960;x+=42)box(x,278,19,4,cream);
 for(const x of [320,640])for(let y=244;y<320;y+=12)box(x-24,y,48,6,'#c9c5bb');
 for(const [i,s] of stops.entries()){
  const x=s.x,y=i<3?14:396;
  const accent=(tn?['#2766a6','#b14a39','#16796d']:['#58537b','#ac5443','#34776a'])[i%3];
  box(x-124,y+6,258,150,ink);box(x-128,y,256,154,tn?'#f9ddb2':'#b5b5ab');
  box(x-124,y+5,248,42,accent);
  for(let a=-110;a<115;a+=36){
   box(x+a,y+11,27,29,ink);box(x+a+4,y+15,18,18,a%4?cream:'#91a6ae');
  }
  box(x-124,y+51,248,42,ink);
  g.fillStyle=cream;g.font='bold 19px monospace';g.textAlign='center';
  g.fillText(s.label.split(' · ')[0],x,y+79,230);
  box(x-20,y+98,40,56,ink);box(x-15,y+102,30,52,accent);box(x+6,y+124,5,5,cream);
  for(const side of [-84,40]){
   box(x+side,y+105,48,40,ink);
   for(let n=0;n<6;n++)box(x+side-6+n*10,y+97,10,16,n%2?cream:accent);
   box(x+side+5,y+122,38,14,'#ffbf79');
  }
  // Each doorway previews its actual street. Cache once per neighbourhood.
  if(data){
   if(!s.preview){
    const tile=document.createElement('canvas');tile.width=480;tile.height=180;
    paint(tile.getContext('2d'),theme,data.places.get(s.street));
    s.preview=tile;
   }
   const place=data.places.get(s.street);
   const yArt=i<3?y+4:y+44;
   const ySign=i<3?y+113:y+3;
   g.imageSmoothingEnabled=false;
   g.drawImage(s.preview,0,0,480,129,x-124,yArt,248,107);
   box(x-124,ySign,248,39,ink);
   g.fillStyle=place.island?'#8ef8ec':cream;
   g.fillText(s.label.split(' · ')[0],x,ySign+26,230);
  }
  for(const dx of [-128,128]){
   box(x+dx-4,y+130,8,30,ink);
   box(x+dx-16,y+105,32,34,'#215645');box(x+dx-10,y+98,21,29,'#589064');
  }
  box(x-19,s.y-6,38,12,ink);box(x-14,s.y-2,28,4,'#00FF68');
  createActor(i%2?'npc:walker-a':'npc:walker-b').draw(g,x+48,s.y-42,2);
 }
 g.textAlign='left';
}
