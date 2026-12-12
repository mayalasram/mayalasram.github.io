// Feet coordinates. Passages use the very same opening as the rendered stairs.
export function floorAt(place,inside,gap,x){
 if(inside){
  if(x<126)return 145;
  return [180,300,420].some(a=>Math.abs(a-x)<22)?142:123;
 }
 if(gap&&Math.abs(x-gap.x)<gap.radius)return 103;
 if(['avenue','square','water','cafe'].includes(place.kind)&&
  [65,120,357,414].some(a=>Math.abs(a-x)<23))return 136;
 return 125;
}
export function moveFeet(place,inside,gap,x,y,nx,ny){
 if(y<floorAt(place,inside,gap,nx))nx=x;
 return [nx,Math.min(173,Math.max(floorAt(place,inside,gap,nx),ny))];
}
