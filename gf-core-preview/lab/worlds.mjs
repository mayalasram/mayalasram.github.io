// Integration boundary: no unverified narrative or cast entries.
export const worlds=Object.freeze(['belgrade','tunis']);
export function createWorldRegistry(entries=[]){const map=new Map();for(const e of entries){if(!worlds.includes(e.world)||! /^[a-zA-Z0-9_-]+$/.test(e.game)||!e.source||!Array.isArray(e.cast)||e.cast.some(c=>typeof c!=='string'||!c.startsWith(`${e.world}:${e.game}:`)))throw Error('Invalid scoped roster');const key=`${e.world}:${e.game}`;if(map.has(key))throw Error('Duplicate game');map.set(key,Object.freeze({...e,cast:Object.freeze([...e.cast])}));}return {list:w=>[...map.values()].filter(e=>e.world===w),allows:(w,g,c)=>map.get(`${w}:${g}`)?.cast.includes(c)??false};}
// Same-world roles only. No NPC guide is inferred for empty or reserved rows.
export const registry=createWorldRegistry([
 {world:'belgrade',game:'BL-SHOP',source:'arcades/data/games.json',cast:['belgrade:BL-SHOP:Baka Zora']},
 {world:'belgrade',game:'BL-FREQ',source:'arcades/data/games.json',cast:['belgrade:BL-FREQ:Marko']},
 {world:'tunis',game:'GLT',source:'tunis/core/chase-routes.js',cast:['tunis:GLT:RAMBO & BORHEN']},
 {world:'tunis',game:'T01',source:'tunis/core/data.js',cast:['tunis:T01:Emine']},
 {world:'tunis',game:'T08',source:'tunis/core/data.js',cast:['tunis:T08:Driver']}
]);
