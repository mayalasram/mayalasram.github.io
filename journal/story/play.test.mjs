import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,key,valid,clear,chapter} from './score.mjs';
import {cast,ending} from './book.mjs';
import {round} from './round.mjs';
import {cities} from '../../shared/walk/routes.js';
// Minimal event harness uses the same buttons, hit tests and handlers as a player.
class E{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.style={}}
 append(x){this.children.push(x);x.parent=this}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
 all(){return this.children.flatMap(x=>[x,...x.all()])}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(){return this.all().filter(x=>x.attrs['aria-pressed']==='true')}
 querySelector(){return null}
 getContext(){return {canvas:this,fillRect(){},fillText(){}}}
}
globalThis.document={createElement:t=>new E(t),querySelector:()=>null};
function solve(n,city,call){
 const root=new E('root'),c=chapter(city,n);let wins=0;
 round(root,{...c,call},city,v=>{wins++;if(n===11)assert.equal(v,call)});
 const buttons=()=>root.all().filter(x=>x.tag==='button'&&!x.disabled);
 function tap(b){assert.ok(b,'Missing control at '+n);b.onclick()}
 const pick=s=>tap(buttons().find(b=>b.textContent===s));
 function sliders(...values){root.all().filter(x=>x.tag==='input').forEach((x,i)=>{x.value=values[i];x.oninput()});pick('Check')}
 switch(n){
 case 1:sliders(1);assert.equal(wins,0);sliders(7);break;
 case 2:for(const x of [2,3,5])pick('◈ '+x);break;
 case 3:sliders(2,6,4);break;
 case 4:case 5:case 13:{
  const cells=root.all().find(x=>x.className==='rt-board').children;
  const route={4:[15,12,9,10,11,8,5,4,1],5:[5,10,11,12,17,22,23,24],13:[1,6,11,16,21,22,23,24]}[n];
  for(const i of route){assert.ok(!cells[i].disabled);tap(cells[i])}break;
 }
 case 6:for(const k of '12345')pick(k);break;
 case 7:pick('↻ +3');pick('↻ +3');break;
 case 8:for(const k of '◯○∘')pick(k);break;
 case 9:case 15:{
  for(const b of buttons())if(!b.disabled)tap(b);
  for(let i=0;i<4&&buttons().length;i++){
   const a=buttons()[0];tap(a);
   for(const b of buttons().filter(x=>x!==a&&x.dataset.value===a.dataset.value)){tap(b);break}
  }
  break;
 }
 case 10:for(const k of city==='Tunis'?'◆●◆▲':'▲◆●◆')pick(k);break;
 case 11:tap(buttons()[call]);break;
 case 12:for(const i of [[1,2,4],[0,3],[0,2]][call])tap(buttons()[i]);pick('Fold');break;
 case 14:for(const i of [0,1,2])tap(buttons()[i]);pick('Play loop');break;
 case 16:for(const [i,count] of [3,1,2].entries())for(let j=0;j<count;j++)tap(buttons()[i]);break;
 case 17:sliders(5,5,5);break;
 case 18:for(const s of city==='Tunis'?['Le Bardo','Béja','Jendouba']:['Zemun','Sremski Karlovci','Novi Sad'])pick(s);break;
 case 19:sliders(17);break;
 case 20:pick('Set the recorder down');
 }
 assert.equal(wins,1,city+' chapter '+n);
}
for(const city of Object.keys(cast))for(const call of [0,1,2]){
 test(city+' · win all 20 rounds, studio decision '+call,()=>{
  let s=fresh();
  for(let n=1;n<=20;n++){
   const c=chapter(city,n);assert.ok(cities[city.toLowerCase()].places.has(c.stop));
   assert.equal(clear(s,n+1),s);
   solve(n,city,call);
   s=JSON.parse(JSON.stringify(clear(s,n,call)));
   assert.equal(s.done,n);assert.ok(valid(s));assert.equal(clear(s,n),s);
  }
  assert.equal(s.call,call);assert.equal(new Set(s.items).size,20);
  for(const role of [0,1])for(const finish of [0,1,2])assert.ok(ending(city,role,s.call,finish,'').join(' ').includes(cast[city][1-role]));
 });
}
test('isolate perspectives, slots and cities, reject corrupt inventory',()=>{
 assert.equal(new Set(Object.keys(cast).flatMap(city=>[0,1].flatMap(r=>['a','b'].map(slot=>key(city,r,slot))))).size,8);
 assert.equal(valid({...fresh(),items:['unexpected']}),false);
});
