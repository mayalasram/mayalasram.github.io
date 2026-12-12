import test from 'node:test';
import assert from 'node:assert/strict';
const listeners=[];
let overlay=null;
globalThis.window={
 addEventListener(type,fn){listeners.push({type,fn})},
 removeEventListener(){}
};
globalThis.document={
 body:{dataset:{}},
 addEventListener(){},
 removeEventListener(){},
 querySelector(selector){return selector.includes('cast-select-overlay')?overlay:null}
};
const {createInput}=await import('./input.js');
function down(key){
 const event={key,repeat:false,preventDefault(){event.blocked=true},target:{tagName:'CANVAS',closest(){return null}}};
 for(const item of listeners)if(item.type==='keydown')item.fn(event);
 return event;
}
test('character select keeps arrow keys out of world movement',()=>{
 const input=createInput();
 input.setMode('world');
 down('ArrowRight');
 assert.deepEqual(input.intent(),{x:1,y:0});
 input.clear();
 overlay={};
 const event=down('ArrowRight');
 assert.equal(event.blocked,undefined);
 assert.deepEqual(input.intent(),{x:0,y:0});
 input.destroy();
});
