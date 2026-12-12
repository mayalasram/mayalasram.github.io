import test from 'node:test';
import assert from 'node:assert/strict';
import {arrival,advance,belts} from './belt.mjs';
for(const hz of [60,90,120])test('Cross all nine belts at '+hz+' Hz',()=>{
 const s=arrival();
 for(let i=0;i<hz*23&&!s.won;i++){
  const b=belts[s.floor];
  const jump=b&&(s.floor===3?s.x>750:s.x>b[0]+b[2]-34);
  advance(s,1,jump,1/hz);
 }
 assert.ok(s.won,JSON.stringify(s));
});
test('A miss returns to a safe belt',()=>{
 const s=arrival();
 for(let i=0;i<210;i++)advance(s,1,false,1/90);
 assert.equal(s.falls,1);assert.equal(s.check,0);assert.equal(s.won,false);
});
