import test from 'node:test';
import assert from 'node:assert/strict';
import {localExit} from './speech.js?v=say2';
function setup(){
 const d=new EventTarget();d.dataset={};d.classList={contains:()=>false};
 d.closed=0;d.close=()=>d.closed++;
 const b={classList:{add(){}}};localExit(d,b);return [d,b];
}
test('Local conversation has its own non-submit return button',()=>{
 const [d,b]=setup();assert.equal(b.type,'button');b.onclick();assert.equal(d.closed,1);
});
test('Escape consumes the close request locally, ignoring repeats',()=>{
 const [d]=setup();
 for(const [key,repeat,count] of [['Enter',false,0],['Escape',false,1],['Escape',true,1]]){
  const e=Object.assign(new Event('keydown',{cancelable:true}),{key,repeat});
  d.dispatchEvent(e);assert.equal(d.closed,count);assert.equal(e.defaultPrevented,key==='Escape');
 }
});
test('Native back request closes the conversation once',()=>{
 const [d]=setup();assert.equal(d.dispatchEvent(new Event('cancel',{cancelable:true})),false);assert.equal(d.closed,1);
});
