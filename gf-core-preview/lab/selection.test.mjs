// Lightweight event harness. No layout, browser defaults or physical devices.
import test from 'node:test';
import assert from 'node:assert/strict';
import {BELGRADE_CAST,TUNIS_CAST} from '../../shared/characters/cast.js';
class Element{
 constructor(tag){this.tag=tag;this.events={};this.style={setProperty(){}};this.children=[];this.isConnected=true}
 append(...elements){this.children.push(...elements)}
 addEventListener(type,fn){this.events[type]=fn}
 setAttribute(k,v){this[k]=v}
 focus(){document.activeElement=this;this.events.focus?.()}
 fire(type,props={}){this.events[type]({target:this,preventDefault(){},stopPropagation(){},...props})}
}
globalThis.document={head:new Element('head'),createElement:tag=>new Element(tag)};
globalThis.requestAnimationFrame=()=>1;
const {mountCharacterSelect}=await import('../../shared/characters/select.js');
for(const cast of [BELGRADE_CAST,TUNIS_CAST]){
 for(const input of [' ','Enter','mouse','touch']){
   test(cast[0].name+' pair / simulated '+(input===' '?'Space':input),()=>{
     const parent=new Element('div');
     let picked;
     mountCharacterSelect(parent,{cast,onPlay:v=>picked=v});
     const root=parent.children[0],panel=root.children[0];
     const [grid,form]=panel.children.slice(3);
     const key=k=>root.fire('keydown',{target:document.activeElement,key:k});
     for(const arrow of ['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','ArrowRight'])key(arrow);
     const card=grid.children[1];
     assert.equal(document.activeElement,card);
     if(input==='mouse'||input==='touch')card.fire('click',{pointerType:input,detail:1});
     else key(input);
     assert.equal(form.hidden,false);
     assert.equal(card['aria-pressed'],'true');
     assert.equal(document.activeElement.id,input==='touch'?'cast-start':'cast-display-name');
     form.fire('submit');
     assert.equal(picked.id,cast[1].id);
   });
 }
}
