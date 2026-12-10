import { demos } from './registry.js';
import { renderDossier } from './present.js';
import { guard } from '../core/guard.js';

guard(document.querySelector('#arcade'));

if (document.body.dataset.catalog != null) {
  const mount = document.querySelector('#catalog');
  for (const demo of demos) renderDossier(mount, demo, 'card');
}

const id = document.body.dataset.demo;
if (id) {
  const demo = demos.find((item) => item.id === id);
  const mount = document.querySelector('#dossier');
  if (demo && mount) renderDossier(mount, demo, 'page');
}
