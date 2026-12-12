import test from 'node:test';
import assert from 'node:assert/strict';
import {identityController} from './identity.mjs';
import {saveEngine} from './saves.mjs';
import {exportPassport,recoverPassport} from './passport.mjs';
import {emptyState,writeStory,loadStory,give} from '../../arcades/src/save.js';
import {loadState,writeState} from '../../tunis/core/save.js';
function store(){
 const m=new Map();
 return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}
test('two original serializers, quantity, Echo, slot isolation, Passport restore',async()=>{
 globalThis.localStorage=store();
 const a=store(),b=store(),i=identityController(a);
 await i.start('local',true);
 const player=i.validate();
 const balance={maxHearts:5,inventorySlots:20};
 const city=emptyState();
 city.character='nika';city.echoes=['E-DIMM-01'];
 give(city,'bread',balance,2);
 writeStory(city);
 const coast=loadState();coast.character='Zoufreya';coast.items=['hamma-card'];writeState(coast);
 for(const world of ['belgrade','tunis']){
   const snapshot=localStorage.getItem('girvinia.'+world+'.v1');
   const inventory=JSON.parse(snapshot).items.map(item=>item.id||item);
   saveEngine(a).save(player,world,'campaign','a',{snapshot,inventory,progress:0});
 }
 recoverPassport(b,exportPassport(a,player),true);
 globalThis.localStorage=store();
 for(const world of ['belgrade','tunis']){
   const engine=saveEngine(b);
   assert.equal(engine.load(player,world,'campaign','b'),null);
   localStorage.setItem('girvinia.'+world+'.v1',engine.load(player,world,'campaign','a').snapshot);
 }
 assert.deepEqual(loadState().items,['hamma-card']);
 assert.equal(loadStory(balance).items[0].qty,2);
 assert.deepEqual(loadStory(balance).echoes,['E-DIMM-01']);
});
import {checkpoints} from './checkpoints.mjs';
test('no cross-game Echo or platform rewards',()=>{
 const records=checkpoints('belgrade',{echoes:['E-DIMM-01'],platform:{B34:{version:1,collected:['coin']}}});
 assert.deepEqual(records['BL-FREQ'].inventory,['E-DIMM-01']);
 assert.deepEqual(records['BL-SHOP'].inventory,[]);
 assert.deepEqual(records.B34.inventory,['coin']);
 assert.throws(()=>checkpoints('tunis',{platform:{B34:{}}}));
 assert.equal(checkpoints('tunis',{done:['T08']}).T01.done,false);
});
