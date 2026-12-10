import assert from 'node:assert/strict';
import { validateProposal } from './validate.js';

const good = {
  kind: 'Character',
  world: 'Tunis',
  name: 'Street violin',
  description: 'A vendor who plays between trams.',
  consent: 'on',
  music: 'https://soundcloud.com/example',
  company: ''
};
assert.equal(validateProposal(good).ok, true);
assert.equal(validateProposal({ ...good, consent: '' }).ok, false);
assert.equal(validateProposal({ ...good, music: 'http://example.com' }).ok, false);
assert.equal(validateProposal({ ...good, company: 'filled' }).ok, false);
assert.equal(validateProposal({ ...good, description: 'short' }).ok, false);
console.log('PASS: contribution proposals require consent, HTTPS, and a quiet honeypot');
