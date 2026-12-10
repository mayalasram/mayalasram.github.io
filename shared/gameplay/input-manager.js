export const BINDS = {
  left: ['ArrowLeft', 'a', 'A', 'q', 'Q'],
  right: ['ArrowRight', 'd', 'D'],
  up: ['ArrowUp', 'w', 'W', 'z', 'Z'],
  down: ['ArrowDown', 's', 'S'],
  jump: [' '],
  sprint: ['Shift'],
  crouch: ['c', 'C'],
  dodge: ['x', 'X'],
  interact: ['e', 'E', 'Enter'],
  tool: ['k', 'K'],
  item: ['l', 'L'],
  map: ['m', 'M'],
  inventory: ['i', 'I'],
  journal: ['j', 'J'],
  pause: ['Escape']
};

export function createInputManager(binds = BINDS) {
  const down = new Set();
  const edges = new Set();
  let pads = {};

  function code(key) {
    for (const [name, keys] of Object.entries(binds)) {
      if (keys.includes(key)) return name;
    }
    return '';
  }

  function press(name) {
    if (!name || down.has(name)) return;
    down.add(name);
    edges.add(name);
  }

  function release(name) {
    down.delete(name);
  }

  function onKeyDown(event) {
    const name = code(event.key);
    if (!name) return false;
    event.preventDefault();
    press(name);
    return true;
  }

  function onKeyUp(event) {
    const name = code(event.key);
    if (name) release(name);
  }

  function clear() {
    down.clear();
    edges.clear();
    pads = {};
  }

  function wish() {
    const pad = navigator.getGamepads ? navigator.getGamepads()[0] : null;
    let x = (down.has('left') ? -1 : 0) + (down.has('right') ? 1 : 0);
    let y = (down.has('up') ? -1 : 0) + (down.has('down') ? 1 : 0);
    let jump = edges.has('jump');
    let jumpHeld = down.has('jump');
    let crouch = down.has('crouch') || down.has('down');
    if (pad && pad.connected) {
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      if (Math.abs(ax) > 0.3) x = ax > 0 ? 1 : -1;
      if (Math.abs(ay) > 0.3) y = ay > 0 ? 1 : -1;
      if (pad.buttons[0] && pad.buttons[0].pressed) {
        if (!jumpHeld) jump = true;
        jumpHeld = true;
      }
      if (pad.buttons[1] && pad.buttons[1].pressed) crouch = true;
    }
    for (const name of Object.keys(pads)) {
      if (name === 'left') x -= 1;
      if (name === 'right') x += 1;
      if (name === 'jump') {
        if (!jumpHeld) jump = true;
        jumpHeld = true;
      }
      if (name === 'crouch') crouch = true;
      if (name === 'sprint') down.add('sprint');
    }
    x = Math.max(-1, Math.min(1, x));
    const snapshot = {
      x, y, jump, jumpHeld, crouch,
      sprint: down.has('sprint'),
      dodge: edges.has('dodge'),
      interact: edges.has('interact'),
      tool: edges.has('tool'),
      item: edges.has('item'),
      map: edges.has('map'),
      inventory: edges.has('inventory'),
      journal: edges.has('journal'),
      pause: edges.has('pause')
    };
    edges.clear();
    return snapshot;
  }

  return {
    onKeyDown, onKeyUp, clear, wish, press, release,
    holdPad(name, on) { if (on) pads[name] = true; else delete pads[name]; },
    held: () => down
  };
}
