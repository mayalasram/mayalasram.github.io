import {avatar} from './avatar.mjs';
import {createIdentity,changeColor,lockIdentity} from './gf-player.js';
import {palette} from './gf-palette.js';
import {localAdapter} from './gf-storage.js';
import {families} from './dna.mjs';
export {palette};
export function identityController(storage){
 const adapter=localAdapter(storage); let player=null;
 function commit(next){if(next.mode==='local')adapter.save(next);player=next;return player;}
 return {get current(){return player},async start(mode,consent){if(mode==='local'&&consent&&adapter.load())throw Error('Local identity already exists; restore it instead');return commit({...await createIdentity(mode,{accepted:consent}),family:'Lily',appearance:avatar(),characterId:crypto.randomUUID()})},restore(){const p=adapter.load();if(!p||!families.includes(p.family)||typeof p.characterId!=='string'||!/^[0-9a-f-]{36}$/i.test(p.characterId))throw Error('No valid local identity');player={...p,appearance:avatar(p.appearance)};return player},appearance(v){if(!player)throw Error('Choose identity first');return commit({...player,appearance:avatar(v)})},family(f){if(!player||player.locked||!families.includes(f))throw Error('Family unavailable');return commit({...player,family:f})},color(c,confirmed){return commit(changeColor(player,c,confirmed))},validate(){if(!player)throw Error('Choose identity first');return commit(lockIdentity(player))}};
}
