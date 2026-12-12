import { modalSoundToggle } from '../shell/sound-toggle.js';
export function openQuestDialog({ title, instructions, color, onClose, wide = false, defer = false }) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', title);
  if (wide) dialog.classList.add('wide-quest');
  dialog.style.cssText = 'box-sizing:border-box;overflow:auto;background:#102416;color:#D0D2CC;border:3px solid ' + color + ';font:14px monospace'
    + (wide ? '' : ';width:min(92vw,480px);max-height:85vh;padding:16px');
  const heading = document.createElement('h2');
  heading.textContent = title;
  const help = document.createElement('p');
  help.textContent = instructions;
  const board = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
  controls.className = 'quest-controls';
  const leave = document.createElement('button');
  leave.type = 'button';
  leave.textContent = 'Back to the street';
  leave.style.marginTop = '12px';
  leave.onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    dialog.remove();
    onClose();
  }, { once: true });
  dialog.append(heading, help, board, status, controls, leave);
  const sound = modalSoundToggle();
  document.body.append(dialog);
  if (!defer) dialog.showModal();
  if (sound) dialog.prepend(sound);

  function button(label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    controls.append(button);
    return button;
  }

  return { dialog, board, status, controls, button, leave };
}
