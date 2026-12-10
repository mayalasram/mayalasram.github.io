import assert from 'node:assert/strict';
import { ORDERS, orderMatches, project, ensureDjerba, remember } from './logic.js';

const first = ORDERS[0];
assert.equal(orderMatches(first, { flower: 'jasmine', foliage: 'olive', wrap: 'paper', ribbon: 'mint' }), true);
assert.equal(orderMatches(first, { flower: 'rose', foliage: 'olive', wrap: 'paper', ribbon: 'mint' }), false);
const spot = project(33.875, 10.774, { lat0: 33.66, lat1: 33.91, lon0: 10.72, lon1: 11.06 }, 480, 270);
assert.ok(spot.x < 120 && spot.y < 80);
const state = {};
remember(state, 'A white jasmine order.');
remember(state, 'A white jasmine order.');
assert.equal(state.djerba.journal.length, 1);
ensureDjerba(state).bouquet = 1;
assert.equal(ensureDjerba(state).bouquet, 1);
console.log('PASS: bouquet match, island projection, journal dedupe');
