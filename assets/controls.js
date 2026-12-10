// QWERTY WASD and AZERTY ZQSD. The letters are the characters the keyboard sends.
const STEPS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], A: [-1, 0], q: [-1, 0], Q: [-1, 0],
  d: [1, 0], D: [1, 0],
  w: [0, -1], W: [0, -1], z: [0, -1], Z: [0, -1],
  s: [0, 1], S: [0, 1]
};

export function direction(key) {
  return STEPS[key] || null;
}

export function isConfirm(key) {
  return key === ' ' || key === 'Enter' || key === 'e' || key === 'E' || key === 'k' || key === 'K';
}

export function isTool(key) {
  return key === 'l' || key === 'L';
}

export function isMap(key) {
  return key === 'm' || key === 'M';
}

export function typingTarget(event) {
  const tag = event.target && event.target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA';
}
