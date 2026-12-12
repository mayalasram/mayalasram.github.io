import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stopsFor} from './overview.js';
import {cityRoutes} from './city-routes.js';
import {describe} from '../places/directory.js';
for(const [theme,count] of [['tunis',72],['belgrade',70]]){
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
