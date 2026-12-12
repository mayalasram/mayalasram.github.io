import {avatar} from './avatar.mjs?v=player1';
import {createIdentity,changeColor,lockIdentity} from './gf-player.js?v=qa2';
import {palette} from './gf-palette.js';
import {localAdapter} from './gf-storage.js?v=qa2';
import {families} from './dna.mjs';
export {palette};

export function identityController(storage){
 const adapter=localAdapter(storage);
 let player=null;
 let revision=null;
 function commit(next){
   if(next.mode==='local'){
     if(JSON.stringify(adapter.load())!==revision)throw Error('Profile changed. Restore local before editing.');
     adapter.save(next);
     revision=JSON.stringify(next);
   }
   player=Object.freeze(next);
   return player;
 }
 return {
   get current(){return player},
   async start(mode,consent){
     if(mode==='local'&&consent&&adapter.load())throw Error('Local identity already exists; restore it instead');
     const base=await createIdentity(mode,{accepted:consent});
     if(mode==='local')revision='null';
     return commit({...base,family:'Lily',familyChanges:0,appearance:avatar(),characterId:crypto.randomUUID()});
   },
   restore(){
     const p=adapter.load();
     if(!p||!families.includes(p.family)||typeof p.characterId!=='string'||!/^[0-9a-f-]{36}$/i.test(p.characterId))throw Error('No valid local identity');
     revision=JSON.stringify(p);
     // Older profiles had no family override. Reading them never rewrites storage.
     player=Object.freeze({familyChanges:0,...p,appearance:avatar(p.appearance)});
     return player;
   },
   appearance(v){
     if(!player)throw Error('Choose identity first');
     return commit({...player,appearance:avatar(v)});
   },
   family(f,confirmed=false){
     if(!player||!families.includes(f))throw Error('Family unavailable');
     if(f===player.family)return player;
     if(player.locked&&(!confirmed||player.familyChanges!==0))throw Error('Family change unavailable');
     return commit({...player,family:f,familyChanges:player.locked?1:0});
   },
   color(c,confirmed){return commit(changeColor(player,c,confirmed))},
   // Apply the entire draft in a single write so a failed save spends no changes.
   finish(look,color,family,confirmed=false){
     if(!player||!families.includes(family))throw Error('Choose an identity and family first');
     const changed=player.locked&&family!==player.family;
     if(changed&&(!confirmed||player.familyChanges))throw Error('Family change unavailable');
     const next=color===player.color?player:changeColor(player,color,confirmed);
     return commit(lockIdentity({...next,appearance:avatar(look),family,familyChanges:changed?1:player.familyChanges}));
   },
   validate(){
     if(!player)throw Error('Choose identity first');
     return commit(lockIdentity(player));
   }
 };
}
