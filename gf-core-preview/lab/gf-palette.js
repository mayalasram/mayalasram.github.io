import {digest} from './gf-id.js';
export const palette = Object.freeze(Object.fromEntries([
['ghost_circuit','#32C96A','#00FF68'],['broken_rose','#C77D9F','#FF3DAA'],['concrete_blue','#649AC4','#36CFFF'],['dusty_violet','#9382B5','#B65CFF'],['vinyl_amber','#C5A363','#FFD83D'],['signal_red','#B65350','#FF394F'],['burnt_peach','#CE9475','#FF793D'],['olive_static','#9BA66C','#C5FF38']].map(([id,analog,neon])=>[id,Object.freeze({analog,neon})])));
export async function initialColor(id){return Object.keys(palette)[(await digest('gf-palette-v1:'+id))[0]%8];}
