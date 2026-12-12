const MODAL_SELECTORS = [
  'dialog:modal',
  '#shell-pause:not([hidden])',
  '.gsb-boot:not([hidden])',
  '.cast-select-overlay',
  '#talk:not([hidden])',
  '.lcd-dialogue:not([hidden])',
  '#panel:not(:empty):not([data-game-controls])',
  '#mix[open]'
];

function activeModal() {
  for (const selector of MODAL_SELECTORS) {
    const node = document.querySelector(selector);
    if (node && !node.hidden && node.getAttribute('aria-hidden') !== 'true') return node;
  }
  return null;
}

export function installModalGuard() {
  const blockOutside = (event) => {
    if (event.target?.closest?.('[data-game-sound-toggle],.gf-travel,.gf-exit')) return;
    const modal = activeModal();
    if (!modal || modal.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  for (const type of ['pointerdown','pointerup','click','contextmenu']) {
    window.addEventListener(type, blockOutside, true);
  }
  return () => {
    for (const type of ['pointerdown','pointerup','click','contextmenu']) {
      window.removeEventListener(type, blockOutside, true);
    }
  };
}
