import test from 'node:test';
import assert from 'node:assert/strict';
import {identityController,palette} from './identity.mjs';
import {resolveRole} from './bridge.mjs';
import {drawPlayer} from './avatar.mjs';
import {createActor,drawMapPlayer} from '../../shared/characters/sprites.js';
import {exportPassport,recoverPassport} from './passport.mjs';
function store(){
 const m=new Map();
 return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
}
test('save the complete draft once, then preserve it across passport recovery',async()=>{
 const s=store(),id=identityController(s);
 const p=await id.start('local',true);
 const c=Object.keys(palette).find(k=>k!==p.color);
 assert.throws(()=>id.finish({tool:'Camera'},c,'Bloom',false));
 assert.equal(id.current,p);
 const saved=id.finish({tool:'Camera',accessory:'Glasses',hair:'Long'},c,'Bloom',true);
 assert.ok(saved.locked);
 assert.equal(saved.changes,1);
 assert.equal(saved.familyChanges,0);
 const copy=store();
 recoverPassport(copy,exportPassport(s,saved),true);
 assert.deepEqual(identityController(copy).restore(),saved);
 assert.throws(()=>id.finish({},p.color,'Circuit',true));
 assert.equal(id.current,saved);
});
test('story tools follow the new slot choice or existing story, within world',()=>{
 assert.equal(resolveRole('belgrade','Camera'),'vuk');
 assert.equal(resolveRole('tunis','Radio'),'Zoufreya');
 assert.equal(resolveRole('belgrade','Radio','vuk'),'vuk');
 assert.equal(resolveRole('tunis','Camera','Zoufreya'),'Zoufreya');
 assert.throws(()=>resolveRole('tunis','Radio','nika'));
});
test('custom sprite on map and in motion, original portraits and NPCs unchanged',()=>{
 let calls=0;
 const colors=new Set();
 const ctx={save(){},restore(){},translate(){},scale(){},fillRect(){colors.add(this.fillStyle)}};
 globalThis.window={location:{hash:'#gf'},parent:{gfSession:{role:'nika',drawPlayer(g,...args){
   calls++;drawPlayer(g,{hairColor:'#BFC7CC',tool:'Radio'},'#32C96A',...args);
 }}}};
 drawMapPlayer(ctx,'nika','idle',0,0,0,1);
 const player=createActor('nika',true);
 player.set('walk');player.step(.2);player.draw(ctx,1,2,2);
 assert.equal(calls,2);
 assert.ok(colors.has('#BFC7CC')&&colors.has('#32C96A'));
 createActor('nika').draw(ctx,0,0);createActor('npc:miki').draw(ctx,0,0);
 window.location.hash='';player.draw(ctx,0,0);
 assert.equal(calls,2);
});
