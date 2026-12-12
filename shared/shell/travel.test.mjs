import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recovery} from './recovery.mjs';
import {phrase} from '../audio/chatter.mjs';
import {emptyState,storySnapshot} from '../../arcades/src/save.js';
import {tunisSnapshot} from '../../tunis/core/save.js';
import {defaultState} from '../../tunis/core/data.js';
test('exit copies are isolated and leave campaign saves untouched',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v)};
 const a=recovery(storage,'p:tunis:a'),b=recovery(storage,'p:tunis:b');
 const first=JSON.stringify(tunisSnapshot(defaultState()));
 const second=storySnapshot(emptyState());
 disk.set('p:tunis:a',first);a.write(first,null);
 assert.equal(a.read().snapshot,first);assert.equal(b.read(),null);
 a.write(JSON.stringify({items:['zou-windscreen']}),first);
 assert.equal(disk.get('p:tunis:a'),first);
 assert.equal(JSON.parse(disk.get('gf:exit:v1:p:tunis:a:prior')).snapshot,first);
 const other=recovery(storage,'p:belgrade:a');other.write(second,null);
 assert.equal(other.read().snapshot,second);
 assert.throws(()=>a.write('bad',null));
 assert.throws(()=>recovery({getItem:()=>null,setItem:()=>{}},'x').write(first,null));
});
test('voice notes are bounded, distinct and pause at punctuation',()=>{
 const line='Ahla bik! Rit jninti?';
 assert.notDeepEqual(phrase('zou',line),phrase('nika',line));
 assert.ok(phrase('nour','a.b')[1].t>phrase('nour','ab')[1].t);
 assert.ok(phrase('vuk','hello '.repeat(100)).at(-1).t<1.55);
});
