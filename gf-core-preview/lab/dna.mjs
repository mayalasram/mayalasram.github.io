export const families=['Lily','Circuit','Numerical','Bloom'];
export function dna(seed,family){if(!families.includes(family))throw Error('Invalid family');let h=2166136261;for(const c of seed){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}const rand=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};return Array.from({length:24},(_,i)=>({a:i*Math.PI/12,r:20+rand()*65,n:Math.floor(rand()*10),w:3+rand()*12}));}
export function notes(seed){return dna(seed,'Lily').slice(0,5).map(p=>220*2**([0,3,5,7,10][p.n%5]/12));}
