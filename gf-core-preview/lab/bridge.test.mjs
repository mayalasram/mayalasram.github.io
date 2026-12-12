import test from 'node:test';
import assert from 'node:assert/strict';
import {connect} from './bridge.mjs';
import {identityController} from './identity.mjs';

test('guest launch, simulated writers, both worlds, re-entry, no persistent writes',async()=>{
 const nodes={};
 function element(){
   return {append(){},showModal(){},close(){},querySelector(){},focus(){},setAttribute(){},style:{},
     getContext:()=>new Proxy({},{get:()=>()=>{}})};
 }
 globalThis.document={addEventListener(){},createElement:element,createTextNode:String,
   getElementById:id=>nodes[id]??=element()};
 globalThis.window={addEventListener(){}};
 globalThis.confirm=()=>true;
 let accesses=0;
 globalThis.localStorage={getItem(){accesses++},setItem(){accesses++}};
 const identity=identityController(localStorage);
 await identity.start('ephemeral',true);identity.validate();
 document.getElementById('campaign').value='a';
 connect(identity,()=>{});
 for(const world of ['Belgrade','Tunis']){
   nodes['choose'+world].onclick();
   const session=window.gfSession;
   assert.equal(session.world,world.toLowerCase());
   assert.equal(session.getItem('story'),null);
   session.setItem('story',JSON.stringify({items:[world]}));
   session.leave();
 }
 nodes.chooseBelgrade.onclick();
 assert.deepEqual(JSON.parse(window.gfSession.getItem('story')).items,['Belgrade']);
 window.gfSession.leave();
 nodes.campaign.value='b';
 nodes.chooseBelgrade.onclick();
 assert.equal(window.gfSession.getItem('story'),null);
 assert.equal(accesses,0);
});
