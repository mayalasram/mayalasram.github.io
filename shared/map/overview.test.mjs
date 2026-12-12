import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stopsFor} from './overview.js';
import {cityRoutes} from './city-routes.js';
import {describe} from '../places/directory.js';
for(const [theme,count] of [['tunis',87],['belgrade',70]]){
 test(theme+' · full map keeps all story entrances and walk destinations',()=>{
  const campaign=Object.keys(cityRoutes[theme].places).map(id=>({id}));
  const stops=stopsFor(theme,campaign);
  assert.equal(stops.length,count);
  assert.equal(new Set(stops.map(p=>p.street)).size,count);
  for(const p of stops)assert.ok(p.x>=13&&p.x<=947&&p.y>=10&&p.y<=551);
  for(const {id} of campaign)assert.equal(stops.filter(p=>p.id===id&&!p.walk).length,1);
  assert.equal(stops.filter(p=>p.street==='lif'&&p.walk).length,theme==='tunis'?1:0);
 });
}
test('Psypo is a Tunis-only visit with the supplied site',()=>{
 assert.equal(describe('tunis',{id:'lif'}).site,'https://barberianera.github.io/');
 assert.equal(describe('belgrade',{id:'lif'}).site,undefined);
});
import {mountOverview} from './overview.js';
test('Held arrow moves smoothly and release coasts to a stop',()=>{
 let frame;
 const noop=()=>{};
 const pen=new Proxy({measureText:()=>({width:40})},{get:(o,k)=>o[k]||noop});
 const canvas={getContext:()=>pen,style:{},dataset:{}};
 globalThis.window={addEventListener:noop,removeEventListener:noop};
 globalThis.document={createElement:()=>canvas,body:{dataset:{}},querySelector:()=>null};
 globalThis.matchMedia=()=>({matches:false});
 globalThis.requestAnimationFrame=f=>{frame=f};
 globalThis.cancelAnimationFrame=noop;
 try{
  const map=mountOverview(canvas,{theme:'tunis',places:[],actorId:'Zoufri',startId:'hafsia',onNear:noop});
  const start=+canvas.dataset.x;
  map.selectDirection([1,0],'right');
  for(let n=1;n<=15;n++)frame(n*16);
  const end=+canvas.dataset.x;
  assert.ok(end>start+25&&end<start+50);
  map.release('right');
  for(let n=16;n<=52;n++)frame(n*16);
  assert.ok(+canvas.dataset.x>end&&+canvas.dataset.x<end+15);
  const rested=+canvas.dataset.x;
  map.selectDirection([-1,0],'left');map.release('left');
  for(let n=53;n<=75;n++)frame(n*16);
  assert.ok(+canvas.dataset.x<rested);
  map.stop();
 }finally{
  for(const k of ['window','document','matchMedia','requestAnimationFrame','cancelAnimationFrame'])delete globalThis[k];
 }
});
