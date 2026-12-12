import test from 'node:test';
import assert from 'node:assert/strict';
import {districts} from '../../tunis/core/data.js';
import {TIMES} from './climate.js';
import {square,tunisDetails} from './district-art.js';
import {landscape} from './landscape.js';

function record(paint){
 const strokes=[];
 const ctx={
  createLinearGradient(){return {addColorStop(i,c){strokes.push([i,c])}}},
  fillRect(...args){assert.ok(args.every(Number.isFinite));strokes.push([typeof this.fillStyle==='string'?this.fillStyle:'gradient',...args])},
  fillText(...args){strokes.push(args)}
 };
 paint(ctx);
 return strokes;
}
test('City plates are deterministic and independent of render order',()=>{
 for(const key of ['coast','concrete']){
  const draw=g=>landscape(g)[key]();
  assert.deepEqual(record(draw),record(draw));
 }
});
test('All five lighting states draw finite coordinates and preserve signs and collision data',()=>{
 const original=JSON.stringify(districts);
 for(const time of TIMES){
  assert.ok(record(g=>square(g,time)).length>500);
  for(const d of districts.filter(d=>d.blocks)){
   const calls=record(g=>tunisDetails(g,d,time));
   for(const b of d.blocks)if(b.sign)assert.ok(calls.some(c=>c[0]===b.sign));
  }
 }
 assert.equal(JSON.stringify(districts),original);
});
