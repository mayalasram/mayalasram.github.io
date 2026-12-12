import test from 'node:test';import assert from 'node:assert/strict';import {routes} from './welcome.mjs';import {guideFor} from './guides.mjs';
test('global creator only; no fallback into game context',()=>{for(const r of routes)assert.equal(guideFor(r).id,'GF-CREATOR-001');assert.equal(guideFor('unknown'),null);assert.equal(guideFor('worlds',{world:'tunis',game:'test'}),null)});
