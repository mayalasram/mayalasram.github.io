import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {existsSync} from 'node:fs';
test('Journal retains original saves, both demos and all local resources',()=>{
 const html=readFileSync('journal.html','utf8');
 for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(!/^(https?:|mailto:|data:|#)/.test(ref))assert.ok(existsSync(ref.split('?')[0]),ref);
 }
 for(const path of ['arcades/index.html','tunis/index.html','journal/story/play.html','city=tunis','city=belgrade'])assert.ok(html.includes(path));
 for(const demo of ['arcades/demo/','tunis/demo/']){
  assert.ok(existsSync(demo+'index.html'));
  assert.ok(!html.includes(demo));
 }
});
test('all cast controls, static render and paused motion',async()=>{
 const nodes={},controls=[];
 let pixels=0;
 class Element{
  constructor(){this.children=[]}
  append(...items){this.children.push(...items)}
  addEventListener(){}
  getContext(){return {fillRect(){pixels++},drawImage(){},save(){},restore(){},translate(){},scale(){},createLinearGradient:()=>({addColorStop(){}})}}
  setAttribute(k,v){this[k]=v}
  click(){this.onclick()}
 }
 globalThis.matchMedia=()=>({matches:true,addEventListener(){}});
 globalThis.window={};
 globalThis.document={addEventListener(){},createElement:()=>new Element(),getElementById:id=>nodes[id]??=new Element(),
 querySelectorAll:()=>['tunis','belgrade'].map(city=>{
  const group=new Element(),p={};
  controls.push({group,p});
  return {dataset:{city},querySelector:s=>s==='p'?p:group};
 })};
 await import('./scenes.mjs');
 assert.ok(pixels>10000);
 assert.equal(nodes.motion.textContent,'Resume motion');
 for(const {group,p} of controls){
   assert.equal(group.children.length,5);
   for(const b of group.children){
     b.click();
     assert.ok(p.textContent.length>5);
     assert.equal(group.children.filter(n=>n['aria-pressed']==='true').length,1);
   }
 }
 assert.deepEqual(controls.map(c=>c.group.children.slice(0,2).map(b=>b.children[1])),[['Zoufreya','Zoufri'],['Nika','Vuk']]);
});
