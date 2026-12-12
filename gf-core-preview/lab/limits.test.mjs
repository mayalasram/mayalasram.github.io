import test from 'node:test';
import assert from 'node:assert/strict';
import {identityController,palette} from './identity.mjs';
import {exportPassport,recoverPassport,parsePassport} from './passport.mjs';
function store(){
 const m=new Map();
 return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}
test('independent limits survive restore, appearance edits and Passport',async()=>{
 const s=store(),a=identityController(s);
 const first=await a.start('local',true);
 a.family('Circuit');a.family('Bloom');a.validate();
 assert.throws(()=>a.family('Lily',false));
 a.family('Numerical',true);
 const colors=Object.keys(palette).filter(c=>c!==first.color);
 a.color(colors[0],true);
 for(const hair of ['Long','Short','Bun'])a.appearance({hair});
 assert.equal(a.current.id,first.id);
 assert.equal(a.current.characterId,first.characterId);
 const raw=exportPassport(s,a.current),copy=store();
 recoverPassport(copy,raw,true);
 for(const source of [s,copy]){
   const profile=identityController(source);
   assert.deepEqual(profile.restore(),a.current);
   assert.throws(()=>profile.family('Circuit',true));
   assert.throws(()=>profile.color(colors[1],true));
 }
 const bad=JSON.parse(raw);bad.player.familyChanges=2;
 assert.throws(()=>parsePassport(JSON.stringify(bad)));
});
test('legacy read is passive, stale tab cannot reset allowance',async()=>{
 const s=store(),a=identityController(s),b=identityController(s);
 await a.start('local',true);
 const old={...a.validate()};delete old.familyChanges;
 s.setItem('gf:identity:v1',JSON.stringify(old));
 a.restore();b.restore();
 assert.equal(s.getItem('gf:identity:v1'),JSON.stringify(old));
 a.family('Bloom',true);
 assert.throws(()=>b.appearance({hair:'Bun'}));
 assert.equal(b.restore().familyChanges,1);
});
test('guest limits stay in memory',async()=>{
 const s=store(),a=identityController(s);
 const p=await a.start('ephemeral',true);
 a.color(Object.keys(palette).find(c=>c!==p.color),true);
 a.validate();a.family('Bloom',true);
 assert.throws(()=>a.family('Circuit',true));
 assert.throws(()=>a.color(p.color,true));
 assert.equal(s.length,0);
});
