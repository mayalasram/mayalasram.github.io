import test from 'node:test';
import assert from 'node:assert/strict';
import {cities} from '../walk/routes.js';
import island from '../../tunis/worlds/djerba/locations.json' with {type:'json'};
import {describe,records} from './directory.js';
import {flowerShop,bambooShop,venueInterior} from './art.js';

for(const [city,entries] of Object.entries(records)){
 test(city+' directory and route coverage',()=>{
  const list=city==='djerba'?island.places.flatMap(p=>[p,...(p.shops||[])]):[...cities[city].places.values()];
  for(const id of Object.keys(entries))assert.ok(list.some(p=>p.id===id),id);
  for(const p of list){
   const r=describe(city,p);
   assert.ok(r.name&&r.intro);
   if(r.pin){assert.equal(new URL(r.maps).hostname,'maps.app.goo.gl');assert.equal(r.maps,r.pin)}
   else if(!r.fiction&&!r.pending)assert.equal(new URL(r.maps).host,'www.google.com');
   if(r.placeId&&!r.pin)assert.equal(new URL(r.maps).searchParams.get('query_place_id'),r.placeId);
   for(const link of [r.source,r.site,r.guide,r.host])if(link)assert.equal(new URL(link).protocol,'https:');
   if(r.phone)assert.match(r.phone.replaceAll(' ',''),/^\+\d{8,15}$/);
   if(!entries[p.id])assert.equal(r.intro,'Welcome to '+p.name+'.');
  }
 });
}
test('IDs stay local and fictional studio has no listing',()=>{
 assert.equal(describe('belgrade',{id:'studio'}).maps,null);
 assert.equal(describe('tunis',{id:'bourgo',name:'Test'}).phone,undefined);
 assert.equal(describe('djerba',{id:'bourgo'}).phone,'+216 27 950 171');
});
test('venue art draws finite rectangles',()=>{
 let count=0;
 const g={fillRect(...args){assert.ok(args.every(Number.isFinite));count++},fillText(){}};
 flowerShop(g);bambooShop(g);venueInterior(g,'tunis','mrabet');venueInterior(g,'belgrade','moskva');
 assert.ok(count>1000);
});
test('Tezdayin shop keeps unpublished details empty and shares no town reviews',()=>{
 const town=island.places.find(p=>p.id==='tezdaine');
 const shop=describe('djerba',town.shops.find(p=>p.id==='cote-bamboo'));
 assert.equal(shop.name,'Coté Bamboo');
 for(const key of ['site','phone','email','hours','instagram','maps','address','guide','placeId'])assert.ok(!shop[key]);
 assert.ok(describe('djerba',town).maps);
});
