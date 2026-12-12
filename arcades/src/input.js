import { direction, isConfirm, isTool, typingTarget } from '../../assets/controls.js';

export function createInput() {
  const held = new Set();
  let last = 'h';
  let interact = false;
  let tool = false;
  let jump = false;
  let crouch = false;
  let mode = 'ui';

  function release() {
    held.clear();
    interact = tool = jump = crouch = false;
  }

  function down(event) {
    if (event.target?.closest?.('.place-card') || typingTarget(event) || document.body.dataset.paused === 'yes' || document.querySelector('dialog:modal, .cast-select-overlay')) return;
    if (isConfirm(event.key) && event.target?.closest?.('button, a, summary, select')) return;
    if (event.repeat && (isConfirm(event.key) || isTool(event.key))) return;
    if (mode === 'ui') return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      const dir = step[0] < 0 ? 'l' : step[0] > 0 ? 'r' : step[1] < 0 ? 'u' : 'd';
      held.add(dir);
      last = dir === 'l' || dir === 'r' ? 'h' : 'v';
      return;
    }
    if (mode === 'ui') return;
    if (isConfirm(event.key)) {
      event.preventDefault();
      if (mode === 'platform') jump = true;
      else interact = true;
      return;
    }
    if (isTool(event.key)) {
      event.preventDefault();
      tool = true;
      return;
    }
    if (event.key === 'c' || event.key === 'C') {
      event.preventDefault();
      crouch = true;
    }
  }

  function up(event) {
    const step = direction(event.key);
    if (!step) return;
    const dir = step[0] < 0 ? 'l' : step[0] > 0 ? 'r' : step[1] < 0 ? 'u' : 'd';
    held.delete(dir);
  }

  function intent() {
    let x = (held.has('l') ? -1 : 0) + (held.has('r') ? 1 : 0);
    let y = (held.has('u') ? -1 : 0) + (held.has('d') ? 1 : 0);
    if (x && y) {
      if (last === 'h') y = 0;
      else x = 0;
    }
    return { x, y };
  }

  function take(name) {
    if (name === 'interact' && interact) { interact = false; return true; }
    if (name === 'tool' && tool) { tool = false; return true; }
    if (name === 'jump' && jump) { jump = false; return true; }
    if (name === 'crouch' && crouch) { crouch = false; return true; }
    return false;
  }

  window.addEventListener('keydown', down, true);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', release);
  window.addEventListener('focus', release);
  document.addEventListener('visibilitychange', release);

  return {
    intent,
    take,
    hold(dir, on) { if (on) held.add(dir); else held.delete(dir); },
    press(name) {
      if (name === 'interact') interact = true;
      if (name === 'jump') jump = true;
      if (name === 'tool') tool = true;
    },
    setMode(next) { if (mode !== next) release(); mode = next; },
    clear: release,
    destroy() {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
      window.removeEventListener('focus', release);
      document.removeEventListener('visibilitychange', release);
      release();
    }
  };
}
