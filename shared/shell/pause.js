import { openCommunity } from './community.js';
let paused = false;
let handlers = {};
let root = null;

export function isPaused() {
  return paused;
}

export function configurePause(next) {
  handlers = next || {};
}

function ensure() {
  if (root) return root;
  root = document.createElement('div');
  root.id = 'shell-pause';
  root.hidden = true;
  root.style.cssText = 'position:fixed;inset:0;z-index:40;display:none;place-content:center;gap:8px;background:rgba(8,14,9,0.86);text-align:center;color:#D0D2CC';
  document.body.append(root);
  return root;
}

function button(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

export function closePause() {
  paused = false;
  document.body.dataset.paused = 'no';
  if (root) {
    root.hidden = true;
    root.style.display = 'none';
  }
  if (handlers.onResume) handlers.onResume();
}

export function openPause() {
  if (paused) return;
  if (handlers.onFreeze) handlers.onFreeze();
  paused = true;
  document.body.dataset.paused = 'yes';
  const host = ensure();
  const title = document.createElement('p');
  title.textContent = 'PAUSED';
  title.style.color = '#39FF14';
  const confirmLeave = button('Leave this attempt', () => {
    closePause();
    if (handlers.onMap) handlers.onMap();
  });
  confirmLeave.hidden = true;
  host.replaceChildren(
    title,
    button('Play', () => closePause()),
    button('Leave your trace', openCommunity),
    button('Settings', () => {
      closePause();
      if (handlers.onSettings) handlers.onSettings();
    }),
    button('Return to map', () => { confirmLeave.hidden = false; }),
    confirmLeave,
    button('← Journal',()=>document.dispatchEvent(new Event('gf:exit-request'))),
    button('Save & exit', () => {
      if (handlers.onSave) handlers.onSave();
      closePause();
      if (handlers.onExit) handlers.onExit();
    })
  );
  host.hidden = false;
  host.style.display = 'grid';
  host.querySelector('button').focus();
}

export function bindPauseKey() {
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    if (event.repeat) return;
    if (paused) {
      event.preventDefault();
      event.stopPropagation();
      closePause();
      return;
    }
    if (handlers.enabled && handlers.enabled() === false) return;
    event.preventDefault();
    event.stopPropagation();
    openPause();
  }, true);
}
