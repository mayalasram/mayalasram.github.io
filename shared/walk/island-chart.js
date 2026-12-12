import {island,paths} from './island.js';
import {landscape} from '../render/landscape.js';

// Diagram coordinates keep adjacent east coast villages individually selectable.
// The catalogue retains the original latitude and longitude for each destination.
export const points={
 airport:[78,53],mellita:[119,72],houmt:[209,45],erriadh:[185,115],
 bourgo:[292,89],midoun:[330,123],'sidi-mahrez':[376,61],temlel:[374,150],
 tezdaine:[421,112],aghir:[406,186],guellala:[200,193],ajim:[61,181],kantara:[274,227]
};
const labels={
 airport:[10,22,'DJE'],mellita:[82,86],houmt:[169,17],erriadh:[134,128],
 bourgo:[225,66],midoun:[272,135],'sidi-mahrez':[340,31],temlel:[322,161],
 tezdaine:[386,85],aghir:[388,197],guellala:[132,204],ajim:[23,195],kantara:[244,240]
};
const edge=[[46,68],[82,38],[130,42],[183,29],[245,35],[274,26],[329,36],[401,49],[439,88],[432,126],[449,151],[418,201],[362,211],[323,201],[275,242],[230,213],[177,224],[139,207],[106,220],[46,192],[63,153],[39,125]];
const ink='#121a2c',cream='#ffefcc',green='#00ff68';
export function labelAt(x,y){
 for(const [id,[u,v,name=island.get(id).name]] of Object.entries(labels))
  if(x>=u&&x<=u+name.length*6+9&&y>=v&&y<=v+14)return id;
}
export function chart(g,won=()=>false,selected){
 const {box:b,disc:d,line:l,rand:r}=landscape(g,732);
 b(0,0,480,270,'#15344c');
 for(let i=0;i<1450;i++)b(r(480),r(270),2+r(11),1,'#35809152');
 function coast(c){
  g.fillStyle=c;g.beginPath();edge.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.fill();g.stroke();
 }
 g.strokeStyle='#287e8b';g.lineWidth=13;coast('#287e8b');
 g.strokeStyle='#f8d393';g.lineWidth=3;coast('#b88e69');
 for(let i=0;i<540;i++){
  const x=80+r(324),y=54+r(139);
  b(x,y,4+r(5),2+r(6),['#957c59','#788058','#d49c72','#d7b783'][r(4)]);
 }
 for(let i=0;i<45;i++){
  const x=91+r(298),y=68+r(119);b(x,y,2,7,ink);d(x+1,y,3,'#22534c');b(x-2,y-2,5,2,'#72a365');
 }
 for(const [i,[,stops]] of paths.entries()){
  const seq=stops.filter(id=>points[id]);
  for(let j=1;j<seq.length;j++){
   const [x,y]=points[seq[j-1]],[u,v]=points[seq[j]];
   for(let k=-2;k<=2;k++){l(x+k,y,u+k,v,ink);l(x,y+k,u,v+k,ink)}
   l(x,y,u,v,['#68e7d7','#ffdcb0','#84deff','#ff90bd'][i]);
  }
 }
 g.font='bold 10px monospace';
 for(const [id,[x,y]] of Object.entries(points)){
  const [u,v,name=island.get(id).name]=labels[id],w=Math.ceil(g.measureText(name).width)+9;
  l(x,y,Math.max(u,Math.min(u+w,x)),v+7,ink);b(u,v,w,14,ink);
  g.fillStyle=id===selected?green:cream;g.fillText(name,u+4,v+10);
  d(x,y,8,ink);d(x,y,5,won(id)?green:['bourgo','tezdaine'].includes(id)?'#ff8ab1':'#f9ce7e');
  if(won(id)){l(x-3,y,x,y+3,ink);l(x,y+3,x+3,y-3,ink)}
  if(selected===id)d(x,y,3,green);
 }
 g.font='bold 15px monospace';g.fillStyle=green;g.fillText('DJERBA',12,252);
 g.font='bold 10px monospace';g.fillStyle=cream;g.fillText('N ↑',451,20);
}
