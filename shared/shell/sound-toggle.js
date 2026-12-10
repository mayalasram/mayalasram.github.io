export function paintSoundToggle(button, on) {
  const label = on ? 'Sound: on' : 'Sound: off';
  button.setAttribute('aria-pressed', String(on));
  button.title = label;
  button.querySelector('span').textContent = label;
}

export function updateSoundToggles(on) {
  document.querySelectorAll('.game-sound').forEach((button) => paintSoundToggle(button, on));
}

export function modalSoundToggle() {
  const main = document.querySelector('[data-game-sound-toggle]:not([hidden])');
  if (!main) return null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'game-sound game-sound-modal';
  button.append(document.createElement('span'));
  paintSoundToggle(button, main.getAttribute('aria-pressed') === 'true');
  button.addEventListener('click', () => main.dispatchEvent(new Event('game-sound-toggle')));
  return button;
}
