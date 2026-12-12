import {test} from 'node:test';
import assert from 'node:assert/strict';
import {translate} from './lang.mjs';
import {chapters,cast,choices,endings,ending} from '../../journal/story/book.mjs';
import {sides} from '../../journal/story/sides.mjs';
import {status} from '../../journal/story/status.mjs';
import {validateProposal} from '../community/validate.js';
function check(s){
 assert.notEqual(translate(s),s,s);
 assert.equal(translate(s,'en'),s);
}
test('both scripts, every Echo, clue, quest outcome and build status',()=>{
 for(const s of [...chapters.flat(Infinity),...choices,...endings,...sides.map(s=>s[3])]) check(s);
 for(const city in cast) for(let i=1;i<=20;i++)check(status(city,i));
});
test('all 36 ending paths preserve the handwritten response',()=>{
 for(const city in cast)for(let i=0;i<2;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
 const lines=ending(city,i,j,k,'Open the radio');
 lines.forEach(check);
 assert.ok(translate(lines[3]).endsWith('Open the radio'));
 }
});
test('map proposals keep stable values regardless of language',()=>{
 for(const kind of ['Business','Organisation','Artist','Character','Place']){
 const data={kind,world:'Both',name:'Example',description:'Test description'};
 assert.ok(validateProposal({...data,consent:true}).ok,kind);
 assert.ok(!validateProposal(data).ok);
 }
});
