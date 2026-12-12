export function advance(state,target,dt){const t=Math.max(0,Math.min(.05,dt));const k=1-Math.exp(-6*t);return {x:state.x+(target.x-state.x)*k,y:state.y+(target.y-state.y)*k};}
export function pose(time,react,reduced){return {bob:reduced?0:Math.sin(time*2.5)*5,scale:reduced?1:1+.18*Math.max(0,Math.min(1,react))};}
