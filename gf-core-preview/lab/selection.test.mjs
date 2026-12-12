// Lightweight event harness. No layout, browser defaults or physical devices.
import test from 'node:test';
import assert from 'node:assert/strict';
import {BELGRADE_CAST,TUNIS_CAST} from '../../shared/characters/cast.js';
class Element{
 constructor(tag){this.tag=tag;this.events={};this.style={setProperty(){}};this.children=[];this.isConnected=true}
 get tagName(){return String(this.tag||'').toUpperCase()}
 append(...elements){for(const el of elements){el.parent=this;this.children.push(el)}}
 addEventListener(type,fn){this.events[type]=fn}
 setAttribute(k,v){this[k]=v}
 contains(node){return node===this||this.children.some(child=>child.contains?.(node))}
 focus(){document.activeElement=this;this.events.focus?.()}
 remove(){this.isConnected=false;if(this.parent)this.parent.children=this.parent.children.filter(child=>child!==this)}
 fire(type,props={}){this.events[type]?.({target:this,preventDefault(){},stopPropagation(){},...props})}
}
const keys=[];
globalThis.window={
 addEventListener(type,fn){keys.push({type,fn})},
 removeEventListener(type,fn){const i=keys.findIndex(item=>item.type===type&&item.fn===fn);if(i>=0)keys.splice(i,1)}
};
globalThis.document={head:new Element('head'),createElement:tag=>new Element(tag),activeElement:null};
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
const {mountCharacterSelect}=await import('../../shared/characters/select.js');
function press(target,key){
 const event={target,key,preventDefault(){event.stopped=true},stopPropagation(){event.stopped=true},repeat:false};
 for(const item of keys)if(item.type==='keydown')item.fn(event);
 return event;
}
const settle=()=>new Promise(resolve=>setTimeout(resolve,0));
function descend(node){return [node,...(node.children||[]).flatMap(descend)]}
for(const cast of [BELGRADE_CAST,TUNIS_CAST]){
 for(const input of [' ','Enter','mouse','touch']){
   test(cast[0].name+' pair / simulated '+(input===' '?'Space':input),async()=>{
     const parent=new Element('div');
     let picked;
     const stop=mountCharacterSelect(parent,{cast,onPlay:v=>picked=v});
     const root=parent.children[0],panel=root.children[0];
     const [grid,form]=panel.children.slice(3);
     for(const arrow of ['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','ArrowRight'])press(document.activeElement,arrow);
     const card=grid.children[1];
     assert.equal(document.activeElement,card);
     press({tagName:'CANVAS'},'ArrowLeft');
     assert.equal(document.activeElement,grid.children[0]);
     press({tagName:'CANVAS'},'ArrowRight');
     assert.equal(document.activeElement,card);
     if(input==='mouse'||input==='touch')card.fire('click',{pointerType:input,detail:1});
     else press(card,input);
     assert.equal(form.hidden,false);
     assert.equal(card['aria-pressed'],'true');
     if(input===' '||input==='Enter')assert.equal(document.activeElement,card,'name field waits until the key finishes');
     await settle();
     assert.equal(document.activeElement.id,input==='touch'?'cast-start':'cast-display-name');
     assert.equal(form.children[0].children[1].value,cast[1].name);
     form.fire('submit');
     assert.equal(picked.id,cast[1].id);
     stop();
   });
 }
}
test('Enter on Confirm is left to the button',()=>{
 const parent=new Element('div');
 const stop=mountCharacterSelect(parent,{cast:BELGRADE_CAST,onPlay(){}});
 const confirm=descend(parent).find(node=>node.id==='cast-start');
 const event=press(confirm,'Enter');
 assert.equal(event.stopped,undefined);
 stop();
});
