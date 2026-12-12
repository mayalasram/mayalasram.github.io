import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verdict,takes,item,award} from './logic.mjs';
import {loadState,writeState} from '../core/save.js';
test('Each dialogue has one reachable, exact inverse EQ',()=>{
 for(const take of takes){
  const wins=[];
  for(let f=250;f<=3000;f+=25)for(let d=0;d<=12;d++)
   if(!verdict(take,f,d))wins.push([f,d]);
  assert.deepEqual(wins,[[take.hz,take.db]]);
 }
});
test('Tunis saves the windscreen once alongside previous objects',()=>{
 const disk=new Map();
 globalThis.localStorage={getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v)};
 const state=loadState();state.items.push('sea-glass');
 assert.ok(award(state));writeState(state);
 const next=loadState();
 assert.equal(award(next),false);
 assert.deepEqual(next.items,['sea-glass',item]);
});
