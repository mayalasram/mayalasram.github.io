import {test} from 'node:test';
import assert from 'node:assert/strict';
import {furniture,fit,rotate,onOne,levels,award} from './logic.mjs';
import {loadState,writeState} from '../core/save.js';
import {cities} from '../../shared/walk/routes.js';
test('El Manar is a Tunis walk, no Belgrade assignment',()=>{
 assert.equal(cities.tunis.places.get('manar').name,'El Manar');
 assert.equal(cities.belgrade.places.has('manar'),false);
});
test('Gigi · rotated furniture fills the shop without blocking a single aisle cell',()=>{
 let used=[];
 for(const [n,turns,index] of [[0,2,0],[1,1,1],[2,1,6],[3,0,8]]){
  let shape=furniture[n];for(let i=0;i<turns;i++)shape=rotate(shape);
  used.push(...fit(shape,index,used));
 }
 assert.deepEqual(used.sort((a,b)=>a-b),[0,1,2,4,5,6,8,9,10,12,13,14]);
});
test('Gigi · reject overlapping, aisle and overflowing placements',()=>{
 assert.equal(fit(furniture[3],2,[]),null);
 assert.equal(fit(furniture[3],12,[]),null);
 assert.equal(fit(furniture[3],0,[5]),null);
 for(const piece of furniture)assert.deepEqual(rotate(rotate(rotate(rotate(piece)))),piece);
});
test('El Padre · phrase boundary tolerance and constant power fade with one bass source',()=>{
 for(const beat of [0,31.5,32,64.4])assert.ok(onOne(beat));
 for(const beat of [1,4,16,29])assert.ok(!onOne(beat));
 for(let i=0;i<=100;i++){
  const {a,b,lowA,lowB}=levels(i,i>50);
  assert.ok(Math.abs(a*a+b*b-1)<1e-6);assert.equal(lowA+lowB,1);
 }
});
test('Both rewards survive Tunis save and reload without duplicates or lost inventory',()=>{
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 const state=loadState();state.items.push('zou-windscreen');
 for(const id of ['gigi','padre']){assert.ok(award(state.items,id));assert.ok(!award(state.items,id))}
 writeState(state);
 assert.deepEqual(loadState().items,['zou-windscreen','bamboo-swatch','manar-vinyl']);
});

import {press,cuts} from './pressing.js';
test('Eddisco · each brief has exactly one cut and a single persistent reward',()=>{
 assert.equal(cities.tunis.places.get('eddisco').kind,'shop');
 assert.ok(!cities.belgrade.places.has('eddisco'));
 for(const brief of cuts){
  const bag=[];
  for(const c of cuts.filter(c=>c!==brief))assert.equal(press(bag,brief,c),false);
  assert.deepEqual(bag,[]);
  const state=loadState();state.items=['bamboo-swatch'];
  for(let i=0;i<2;i++)assert.ok(press(state.items,brief,brief));
  writeState(state);
  assert.deepEqual(loadState().items,['bamboo-swatch','ryder-vinyl']);
 }
});
