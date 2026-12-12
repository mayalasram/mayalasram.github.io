import {palette} from './gf-palette.js';
const key='gf:identity:v1';
export function localAdapter(storage){
 return Object.freeze({save(p){if(p.mode!=='local')throw Error('Only local identities may be saved'); storage.setItem(key,JSON.stringify(p));},load(){const raw=storage.getItem(key);if(raw===null)return null;const p=JSON.parse(raw);if(p.version!==1||p.mode!=='local'||p.paletteVersion!==1||!Object.hasOwn(palette,p.color)||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(p.id)||![0,1].includes(p.changes)||(p.familyChanges!==undefined&&![0,1].includes(p.familyChanges))||typeof p.locked!=='boolean')throw Error('Invalid saved identity');return Object.freeze(p);}});
}
