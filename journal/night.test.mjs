import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,stun,active,contact,collect,progress} from './maze-rules.mjs';
import {appears} from '../shared/characters/cxstello.js';
import {chapters,cast,ending} from './story/book.mjs';
import {sides} from './story/sides.mjs';
test('patrol is harmless for exactly 15 active seconds',()=>{
 const cop={until:0},run={time:23.999,lives:2,safe:0};
 stun(cop,9);assert.equal(active(cop,23.999),false);
 assert.equal(contact(run,[cop],()=>true),false);
 run.time=24;assert.ok(contact(run,[cop],()=>true));assert.equal(run.lives,1);
 assert.equal(contact(run,[cop],()=>true),false);
 run.time=26.5;assert.ok(contact(run,[cop],()=>true));assert.equal(progress(run,new Set(['a'])),'over');
});
test('a heart grants one extra encounter and the final dot wins',()=>{
 const run={lives:1,time:0,safe:0,heart:'a'},dots=new Set(['a','b']);
 collect(run,'a',dots);collect(run,'a',dots);assert.equal(run.lives,2);
 contact(run,[{until:0}],()=>true);assert.equal(progress(run,dots),'playing');
 collect(run,'b',dots);assert.equal(progress(run,dots),'won');
 assert.deepEqual(Object.values(levels).map(l=>l.count),[2,3,4]);
});
test('Cxstello is restricted to Tunis even on a forced preview',()=>{
 assert.ok(appears('tunis',0));assert.ok(!appears('tunis',.9));assert.ok(!appears('belgrade',0,true));
});
test('20 dual chapters, unique Echoes and valid side quest returns',()=>{
 assert.equal(chapters.length,20);assert.equal(new Set(chapters.map(c=>c[3])).size,20);
 for(const [,a,b,e,c] of chapters)assert.ok(a[1]&&b[1]&&e&&c);
 for(const [,n] of sides)assert.ok(chapters[n-1]);
});
test('36 combinations retain perspective, call choice and notebook answer',()=>{
 const paths=new Set();
 for(const [city,pair] of Object.entries(cast))for(let r=0;r<2;r++)for(let c=0;c<3;c++)for(let e=0;e<3;e++){
  const words=ending(city,r,c,e,'my line').join(' ');
  assert.ok(words.includes(pair[1-r])&&words.includes('my line'));paths.add(words);
 }
 assert.equal(paths.size,36);
});
import {artist,collection} from '../shared/characters/cxstello.js';
import {cities} from '../shared/walk/routes.js';
import {describe} from '../shared/places/directory.js';
import {paint} from '../shared/walk/scenery.js';
test('EKCCI walk, direct pin, four displays and artist stay together',()=>{
 const place=cities.tunis.places.get('ekcci');
 assert.ok(!cities.belgrade.places.has('ekcci'));
 assert.equal(describe('tunis',place).maps,artist.pin);
 assert.equal(collection.length,4);
 const counts=new Set();
 const g=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]||((...a)=>{if(k==='fillText')counts.add(a[0])})});
 paint(g,'tunis',place,true);
 for(const n of ['1','2','3','4'])assert.ok(counts.has(n));
});
import {status} from './story/status.mjs';
test('both routes distinguish current mechanics from the proposed ending',()=>{
 for(const city of Object.keys(cast)){
  for(let n=1;n<=20;n++)assert.ok(status(city,n).length>10);
  assert.match(status(city,3),/^In the build/);
  assert.match(status(city,19),/^Proposed scene/);
  assert.match(status(city,20),/^Story Room only/);
 }
});
