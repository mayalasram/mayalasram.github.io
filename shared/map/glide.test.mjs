import {test} from 'node:test';
import assert from 'node:assert/strict';
import {glide} from './glide.js';
test('Touch drag steers, stops at cancel and never fires a place click',()=>{
 const c=new EventTarget(),moves=[];
 c.style={};c.setPointerCapture=()=>{};
 const detach=glide(c,(x,y)=>moves.push([x,y]));
 const send=(name,x,y)=>c.dispatchEvent(Object.assign(new Event(name),{pointerId:1,button:0,clientX:x,clientY:y,detail:1}));
 let taps=0;c.addEventListener('click',()=>taps++);
 send('pointerdown',50,50);send('pointermove',80,90);send('pointerup');send('click');
 assert.deepEqual(moves,[[.6,.8],[0,0]]);assert.equal(taps,0);
 send('pointerdown',0,0);send('pointerup');send('click');assert.equal(taps,1);
 send('pointerdown',0,0);send('pointermove',-12,0);send('pointercancel');
 assert.deepEqual(moves.at(-1),[0,0]);detach();
 send('pointerdown',0,0);send('pointermove',-12,0);assert.equal(moves.length,4);
});
