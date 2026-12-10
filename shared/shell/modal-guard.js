const MODAL_SELECTORS = [
  '.gsb-boot:not([hidden])',
  '.cast-select-overlay',
  '#talk:not([hidden])',
  '.lcd-dialogue:not([hidden])',
  '#panel:not(:empty)',
  '#mix[open]',
  '#shell-pause:not([hidden])'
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
    const modal = activeModal();
    if (!modal || modal.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
  };
  for (const type of ['pointerdown','pointerup','click','contextmenu']) {
    document.addEventListener(type, blockOutside, true);
  }
  return () => {
    for (const type of ['pointerdown','pointerup','click','contextmenu']) {
      document.removeEventListener(type, blockOutside, true);
    }
  };
}
