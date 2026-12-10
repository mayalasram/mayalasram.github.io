export function keycap(button, symbol, label = button.textContent) {
  button.classList.add('game-keycap');
  button.dataset.keycap = symbol;
  button.setAttribute('aria-label', label);
  const text = document.createElement('span');
  text.textContent = label;
  button.replaceChildren(text);
  return button;
}
