import {newId} from './gf-id.js';
import {palette,initialColor} from './gf-palette.js';
export async function createIdentity(mode,{accepted=false}={}){
 if(!accepted) throw Error('Consent required');
 if(!['local','ephemeral'].includes(mode)) throw Error('Mode unavailable');
 const id=newId(); return Object.freeze({version:1,id,mode,paletteVersion:1,color:await initialColor(id),changes:0,locked:false});
}
export function changeColor(p,color,confirmed=false){
 if(!confirmed||p.locked||p.changes!==0||!Object.hasOwn(palette,color)||p.color===color) throw Error('Color change unavailable');
 return Object.freeze({...p,color,changes:1});
}
export const lockIdentity=p=>Object.freeze({...p,locked:true});
