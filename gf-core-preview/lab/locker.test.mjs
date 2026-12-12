import test from 'node:test';
import assert from 'node:assert/strict';
import {identityController} from './identity.mjs';
import {locker,lockerKey,bindLocker,pieces} from '../../shared/characters/locker.mjs';
import {collection} from '../../shared/characters/cxstello.js';
import {exportPassport,parsePassport,recoverPassport} from './passport.mjs';
import {saveEngine} from './saves.mjs';
const storage=()=>{
 const m=new Map();
 return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
};
async function profile(s,mode='local'){
 const identity=identityController(s);await identity.start(mode,true);return identity.validate();
}
test('locker keeps two unique designs across reload and slots, isolated by identity',async()=>{
 const s=storage(),p=await profile(s),bag=locker(s);
 for(const city of ['tunis','belgrade'])for(const slot of ['a','b'])saveEngine(s).save(p,city,'one',slot,{progress:0,inventory:[city]});
 for(const piece of pieces){
  assert.equal(collection[piece.display][0],piece.name);
  bag.collect(p,piece.id);bag.collect(p,piece.id);
 }
 assert.deepEqual(locker(s).list(identityController(s).restore()),['black-heart','three-thorns']);
 for(const city of ['tunis','belgrade'])for(const slot of ['a','b'])assert.deepEqual(saveEngine(s).load(p,city,'one',slot).inventory,[city]);
 assert.deepEqual(bag.list({...p,characterId:'different'}),[]);
 assert.throws(()=>bag.collect(p,'bow-choker'));
 assert.throws(()=>bag.collect({...p,locked:false},'black-heart'));
});
test('temporary jewellery never touches storage and expired sessions cannot write',async()=>{
 const p=await profile(storage(),'ephemeral'),bag=locker(new Proxy({},{get(){throw Error('storage accessed')}}));
 let open=true;
 const session=bindLocker(bag,p,()=>open);
 session.collect('black-heart');assert.deepEqual(session.list(),['black-heart']);
 open=false;assert.throws(()=>session.collect('three-thorns'));
 assert.deepEqual(locker(null).list(p),[]);
});
test('Passport restores jewellery with consent and accepts earlier backups',async()=>{
 const s=storage(),p=await profile(s),bag=locker(s),dest=storage();
 pieces.forEach(piece=>bag.collect(p,piece.id));
 const raw=exportPassport(s,p),file=JSON.parse(raw);
 assert.equal(parsePassport(raw).items,2);
 assert.throws(()=>recoverPassport(dest,raw,false));assert.equal(dest.length,0);
 recoverPassport(dest,raw,true);
 assert.deepEqual(locker(dest).list(p),bag.list(p));
 const existing=storage();locker(existing).collect(p,'black-heart');
 assert.throws(()=>recoverPassport(existing,raw,true));assert.deepEqual(locker(existing).list(p),['black-heart']);
 for(const invalid of [null,['bad'],['black-heart','black-heart']]){
  file.locker=invalid;assert.throws(()=>parsePassport(JSON.stringify(file)));
 }
 delete file.locker;const old=storage();recoverPassport(old,JSON.stringify(file),true);
 assert.deepEqual(locker(old).list(p),[]);
});
test('unreadable locker is never overwritten',async()=>{
 const s=storage(),p=await profile(s);s.setItem(lockerKey(p),'broken');
 assert.throws(()=>locker(s).collect(p,'black-heart'));assert.equal(s.getItem(lockerKey(p)),'broken');
});
