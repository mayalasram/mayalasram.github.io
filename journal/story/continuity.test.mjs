import test from 'node:test';
import assert from 'node:assert/strict';
import {bonuses,chapter,clear,fresh,valid} from './score.mjs';
import {cast,choices,ending} from './book.mjs';
import {sides} from './sides.mjs';
import {cities} from '../../shared/walk/routes.js';
import {BELGRADE_CAST,TUNIS_CAST} from '../../shared/characters/cast.js';
import {round} from './round.mjs';

class E{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.style={}}
 append(x){this.children.push(x);x.parent=this}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 all(){return this.children.flatMap(x=>[x,...x.all()])}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(){return []}
 querySelector(){return null}
 getContext(){return {canvas:this,fillRect(){},fillText(){}}}
}
globalThis.document={createElement:t=>new E(t),querySelector:()=>null};

test('atlas counts are 87 Tunis, 13 island, 70 Belgrade',()=>{
 assert.equal(cities.tunis.places.size,87);
 assert.equal(cities.belgrade.places.size,70);
 assert.equal([...cities.tunis.places.values()].filter(p=>p.island).length,13);
 assert.equal(cities.tunis.places.size+cities.belgrade.places.size,157);
});

test('perspectives stay on their own tools',()=>{
 assert.deepEqual(BELGRADE_CAST.map(p=>[p.id,p.tool]),[['nika','radio'],['vuk','camera']]);
 assert.deepEqual(TUNIS_CAST.map(p=>[p.id,p.tool]),[['Zoufreya','radio'],['Zoufri','camera']]);
 assert.deepEqual(cast.Belgrade,['Nika','Vuk']);
 assert.deepEqual(cast.Tunis,['Zoufreya','Zoufri']);
});

test('every story stop exists and every side quest names a chapter',()=>{
 for(const city of Object.keys(cast))for(let n=1;n<=20;n++){
  const row=chapter(city,n);
  assert.equal(cities[city.toLowerCase()].places.has(row.stop),true,city+' '+n+' '+row.stop);
 }
 for(const [world,n] of sides){
  assert.ok(chapter(world==='Journal'?'Belgrade':world,n));
 }
});

test('36 endings stay unique with or without the optional Tunis lines',()=>{
 const bare=new Set(),noted=new Set();
 const extras=['zou-windscreen','manar-vinyl','bamboo-swatch','ryder-vinyl'];
 for(const city of Object.keys(cast))for(let role=0;role<2;role++)for(let call=0;call<3;call++)for(let finish=0;finish<3;finish++){
  const plain=ending(city,role,call,finish,'').join('\n');
  const line=ending(city,role,call,finish,'a private line').join('\n');
  assert.equal(line.includes('a private line'),true);
  assert.equal(ending(city,role,call,finish,'   ').join('\n').includes('I left room.'),true);
  bare.add(plain);noted.add(line);
  assert.equal(bonuses('Belgrade',1,extras).length,0);
  assert.equal(bonuses(city,2,extras).length,0);
 }
 assert.equal(bare.size,36);
 assert.equal(noted.size,36);
 const withItems=bonuses('Tunis',1,extras).concat(bonuses('Tunis',14,extras),bonuses('Tunis',16,extras));
 assert.equal(withItems.length,3);
 assert.deepEqual(bonuses('Tunis',1,[]),[]);
 assert.equal(withItems.join(' '),bonuses('Tunis',1,['zou-windscreen'])[0]+' '+bonuses('Tunis',14,['manar-vinyl'])[0]+' '+bonuses('Tunis',16,['bamboo-swatch'])[0]);
});

test('chapter 11 changes the chapter 12 fold and the chapter 20 callback',()=>{
 const folds=[];
 for(const call of [0,1,2]){
  const root=new E('root');
  round(root,{...chapter('Belgrade',12),call},'Belgrade',()=>{});
  folds.push(root.all().find(node=>node.tag==='p').textContent);
  const words=ending('Belgrade',0,call,0,'').join(' ');
  assert.equal(words.includes(['clean take','coffee note','door is still ajar'][call]),true);
 }
 assert.equal(new Set(folds).size,3);
 assert.deepEqual(choices,['Finish the take','Leave a coffee note','Give them space']);
});

test('optional rewards do not change the saved story inventory',()=>{
 let state=fresh();
 for(let n=1;n<=20;n++)state=clear(state,n,n===11?1:null);
 assert.equal(valid(state),true);
 assert.equal(state.items.length,20);
 assert.equal(state.items.includes('zou-windscreen'),false);
});
