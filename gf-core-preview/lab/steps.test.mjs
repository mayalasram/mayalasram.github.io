import test from 'node:test';
import assert from 'node:assert/strict';
import {steps} from './steps.mjs';
import {options} from './avatar.mjs';
import {readFileSync} from 'node:fs';
test('Guided studio starts with perspective and offers every existing field once',()=>{
 assert.equal(steps[0],'tool');
 assert.deepEqual([...steps].sort(),[...Object.keys(options),'family','identityColor'].sort());
});
test('Quick action and preview are outside the optional controls',()=>{
 const html=readFileSync(new URL('index.html',import.meta.url),'utf8');
 for(const id of ['avatarPreview','avatarSave','stepBack','stepNext','stepChoices','campaign','guest','local','restore']){
  assert.equal(html.split('id="'+id+'"').length,2,id);
 }
 assert.ok(html.indexOf('id="avatarPreview"')<html.indexOf('id="stepChoices"'));
});
