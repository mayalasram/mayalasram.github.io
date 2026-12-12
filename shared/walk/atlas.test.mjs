import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {cities} from './routes.js';
import {layouts,network} from './network.js';
import {paint} from './scenery.js?v=book2';
import {districts} from '../../tunis/core/data.js';
const original=JSON.parse(readFileSync('arcades/data/world.json')).locations;
for(const [city,data] of Object.entries(cities)){
 const {places,lines}=data;
 test(city+' · connected, named and selectable stops',()=>{
  const visited=new Set([lines[0].stops[0]]);
  for(const id of visited)for(const line of places.get(id).lines)for(const key of line.stops)visited.add(key);
  assert.equal(visited.size,places.size);
  for(const line of lines)assert.equal(line.stops.length,new Set(line.stops).size);
  const layout=layouts[city];
  assert.deepEqual(new Set(Object.keys(layout)),visited);
  for(const [id,[x,y]] of Object.entries(layout)){
   assert.ok(x>10&&x<950&&y>10&&y<550);
   for(const [other,[a,b]] of Object.entries(layout))if(other!==id)assert.ok(Math.hypot(x-a,y-b)>24,id+' '+other);
  }
 });
 test(city+' · campaign entrances and exploration-only destinations',()=>{
  const ids=[...places.values()].map(p=>p.game).filter(Boolean);
  const expected=city==='tunis'?districts:original.filter(p=>p.status==='playable');
  assert.deepEqual(ids.sort(),expected.map(p=>p.id).sort());
  if(city==='belgrade')for(const loc of original.filter(p=>p.status!=='playable'))assert.ok(places.has(loc.id));
 });
 test(city+' · all scene and café draw commands are finite and streets distinct',()=>{
  const hashes=new Set();
  let h=0;
  function mark(...args){for(const n of args){assert.ok(Number.isFinite(n));h=Math.imul(31,h)+Math.round(n)|0}}
  const ctx={save(){},restore(){},translate:mark,fillRect:mark,moveTo:mark,lineTo:mark,arc:mark,beginPath(){},stroke(){},fill(){},measureText:t=>({width:t.length*8}),fillText(t,x,y){mark(x,y)},createLinearGradient:()=>({addColorStop(){}})};
  for(const p of places.values()){
   h=0;paint(ctx,city,p);assert.ok(!hashes.has(h),p.name);hashes.add(h);
   if(p.kind==='cafe')paint(ctx,city,p,true);
   network(ctx,city,data,p.lines[0],p);
  }
 });
}
test('Approved regional corridors in travel order',()=>{
 for(const [city,index,keys] of [['tunis',6,['rades','lif','borj','ham']],['tunis',7,['beja','salem','jend']],['belgrade',6,['groc','smed']],['belgrade',7,['zemun','karl','noviSad']]]){
  assert.deepEqual(cities[city].lines[index].stops.filter(id=>keys.includes(id)),keys);
 }
});

import {blockStops} from '../map/block.js';
import {badge} from './network.js';
for(const [city,data] of Object.entries(cities)){
 test(city+' · every neighbourhood starts at its own door with distinct reachable stops',()=>{
  for(const key of data.places.keys()){
   const stops=blockStops(data,key);
   assert.equal(stops[0].street,key);
   assert.equal(new Set(stops.map(p=>p.street)).size,stops.length);
   assert.ok(stops.length>1&&stops.length<=6);
   for(const p of stops)assert.ok(data.places.has(p.street));
  }
 });
}
test('Open lock is always drawn and only wins earn a tick',()=>{
 let locks=0,ticks=0;
 const ctx={save(){},restore(){},translate(){},fillRect(x,y,w,h){if(w===11&&h===8)locks++},beginPath(){},moveTo(){},lineTo(){},stroke(){ticks++}};
 badge(ctx,0,0,false);assert.deepEqual([locks,ticks],[1,0]);
 badge(ctx,0,0,true);assert.deepEqual([locks,ticks],[2,1]);
});
