// Canvas visual helpers; palette is sourced from theme.css.
export function color(name){return getComputedStyle(document.documentElement).getPropertyValue(name).trim()}
export function heart(ctx,x,y,size=2){const rows=['0110110','1111111','1111111','0111110','0011100','0001000'];ctx.fillStyle=color('--pink');rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')ctx.fillRect(x+i*size,y+j*size,size,size)}))}
export function neon(ctx,x,y,w,h){ctx.strokeStyle=color('--neon-pink');ctx.strokeRect(x,y,w,h);ctx.strokeStyle=color('--neon-green');ctx.strokeRect(x+2,y+2,w-4,h-4)}
