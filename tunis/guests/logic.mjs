export const furniture=[
 [[0,0],[1,0],[1,1]], // corner seat
 [[0,0],[0,1]],       // bench
 [[0,0],[1,0],[2,0]], // shelf
 [[0,0],[0,1],[1,0],[1,1]]
];
export function rotate(shape){
 const height=Math.max(...shape.map(p=>p[1]));
 return shape.map(([x,y])=>[height-y,x]);
}
export function fit(shape,index,used){
 const cells=[];
 for(const [x,y] of shape){
  const col=index%4+x,row=Math.floor(index/4)+y;
  if(col>=3||row>=4||used.includes(row*4+col))return null;
  cells.push(row*4+col);
 }
 return cells;
}
export const rewards={padre:'manar-vinyl',gigi:'bamboo-swatch'};
export function award(items,id){
 if(items.includes(rewards[id]))return false;
 items.push(rewards[id]);return true;
}
export function onOne(beat){
 const phase=((beat%32)+32)%32;
 return Math.min(phase,32-phase)<=.65;
}
export function levels(fader,swap){
 const angle=fader*Math.PI/200;
 return {a:Math.cos(angle),b:Math.sin(angle),lowA:swap?0:1,lowB:swap?1:0};
}
