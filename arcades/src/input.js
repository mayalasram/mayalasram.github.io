const MAP = {
  ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd',
  a: 'l', A: 'l', d: 'r', D: 'r', w: 'u', W: 'u', s: 'd', S: 'd'
};

export function createInput() {
  const held = new Set();
  let last = 'h';
  let interact = false;
  let tool = false;
  let jump = false;

  function typing(event) {
    const tag = event.target && event.target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A';
  }

  function down(event) {
    const talk = document.querySelector('#talk');
    if (talk && !talk.hidden && (event.key === 'Enter' || event.key === ' ')) return;
    if (typing(event)) return;
    const dir = MAP[event.key];
    if (dir) {
      event.preventDefault();
      held.add(dir);
      last = dir === 'l' || dir === 'r' ? 'h' : 'v';
    } else if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
      event.preventDefault();
      interact = true;
    } else if (event.key === ' ') {
      event.preventDefault();
      tool = true;
      jump = true;
    }
  }

  function up(event) {
    const dir = MAP[event.key];
    if (dir) held.delete(dir);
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
    return false;
  }

  function blur() { held.clear(); }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', blur);
  document.addEventListener('visibilitychange', blur);

  return {
    intent,
    take,
    hold(dir, on) { if (on) held.add(dir); else held.delete(dir); },
    press(name) { if (name === 'interact') interact = true; if (name === 'jump') jump = true; if (name === 'tool') tool = true; },
    destroy() {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      document.removeEventListener('visibilitychange', blur);
      held.clear();
    }
  };
}
