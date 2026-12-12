import {locker,lockerKey,validatePieces} from '../../shared/characters/locker.mjs';
import {avatar} from './avatar.mjs?v=field1';
import {localAdapter} from './gf-storage.js?v=qa2';
import {families} from './dna.mjs';
import {saveEngine} from './saves.mjs';
import {collection} from './culture.mjs';
const ID='gf:identity:v1', MAX=1000000;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const token=/^[a-zA-Z0-9_-]{1,80}$/;
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
export function parsePassport(raw){
 if(typeof raw!=='string'||raw.length>MAX)throw Error('Invalid file size');
 const d=JSON.parse(raw);if(d?.format!=='gfpassport'||d.version!==1||!Array.isArray(d.saves)||d.saves.length>500)throw Error('Unsupported passport');
 const p=d.player;if(!p||p.mode!=='local'||!p.locked||!uuid.test(p.characterId)||!families.includes(p.family))throw Error('Invalid identity');
 const clean=Object.fromEntries(['version','id','mode','paletteVersion','color','changes','locked','family','characterId'].map(k=>[k,p[k]]));
 clean.familyChanges=p.familyChanges===undefined?0:p.familyChanges;
 clean.appearance=avatar(p.appearance);
 const temp=memory();localAdapter(temp).save(clean);localAdapter(temp).load();
 const seen=new Set(), saves=[];for(const s of d.saves){if(!s||![s.world,s.game,s.slot].every(x=>typeof x==='string'&&token.test(x)))throw Error('Invalid scope');const k=`gf:save:v1:${p.id}:${p.characterId}:${s.world}:${s.game}:${s.slot}`;if(seen.has(k))throw Error('Duplicate save');seen.add(k);const r=s.record; if(!r||r.scope!==k)throw Error('Invalid record scope');temp.setItem(k,JSON.stringify(r));const checked=saveEngine(temp).load(clean,s.world,s.game,s.slot);saves.push([k,JSON.stringify({version:1,scope:k,...checked})]);}
 const rk=`gf:records:v1:${p.id}:${p.characterId}`;if(!Array.isArray(d.records))throw Error('Invalid records');temp.setItem(rk,JSON.stringify(d.records));const records=collection(temp).list(clean);
 const items=validatePieces(d.locker===undefined?[]:d.locker);
 const entries=[[ID,JSON.stringify(clean)],...saves,[rk,JSON.stringify(records)]];
 if(items.length)entries.push([lockerKey(clean),JSON.stringify(items)]);
 return {player:clean,entries,count:saves.length,records:records.length,items:items.length};
}
export function exportPassport(storage,p){if(p?.mode!=='local'||!p.locked)throw Error('Validated local identity required');const prefix=`gf:save:v1:${p.id}:${p.characterId}:`, saves=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith(prefix)){const [world,game,slot]=k.slice(prefix.length).split(':');saves.push({world,game,slot,record:JSON.parse(storage.getItem(k))});}}const raw=JSON.stringify({format:'gfpassport',version:1,player:p,saves,records:collection(storage).list(p),locker:locker(storage).list(p)});parsePassport(raw);return raw;}
export function recoverPassport(storage,raw,consent){if(!consent)throw Error('Recovery consent required');const d=parsePassport(raw);if(storage.getItem(ID)!==null||d.entries.some(([k])=>storage.getItem(k)!==null))throw Error('Existing data detected; recovery requires a clean browser profile');const written=[];try{for(const [k,v] of d.entries){storage.setItem(k,v);written.push(k)}}catch(e){for(const k of written)storage.removeItem(k);throw e}return d;}
