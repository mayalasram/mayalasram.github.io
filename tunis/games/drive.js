import { color, heart } from '../core/visual.js';

/**
 * T08 Relais Run. Canvas 2D only. This module creates no audio nodes.
 * Lanes at x 85, 160 and 235. Hazards scroll at 125 px/s.
 * A car is 26×40. A cone is 16×18. Goal: t reaches 25, shown as distance t×20 = 500.
 */
export function drive(root, finish) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  canvas.draggable = false;
  canvas.setAttribute('aria-label', 'Top-down road. Steer left or right. Avoid cars and cones.');
  root.append(canvas);
  const gfx = canvas.getContext('2d');
  let lane = 1;
  let t = 0;
  let obs = [];
  let frame = 0;
  let last = 0;
  let active = false;
  const lanes = [85, 160, 235];
  const status = document.createElement('p');
  root.append(status);

  function draw() {
    gfx.fillStyle = '#aab5a9';
    gfx.fillRect(0, 0, 320, 320);
    gfx.fillStyle = '#626e65';
    gfx.fillRect(45, 0, 230, 320);
    gfx.fillStyle = '#c9d1c5';
    for (let y = -40; y < 320; y += 40) {
      for (const x of [122, 197]) gfx.fillRect(x, (y + t * 100) % 360, 2, 20);
    }
    for (const item of obs) {
      if (item.kind === 'cone') {
        gfx.fillStyle = '#c4a574';
        gfx.fillRect(lanes[item.l] - 8, item.y, 16, 18);
        gfx.strokeStyle = '#435249';
        gfx.strokeRect(lanes[item.l] - 8, item.y, 16, 18);
      } else {
        gfx.fillStyle = '#b9a99a';
        gfx.fillRect(lanes[item.l] - 13, item.y, 26, 40);
        gfx.strokeStyle = '#435249';
        gfx.strokeRect(lanes[item.l] - 13, item.y, 26, 40);
      }
    }
    gfx.fillStyle = '#C6BA9E';
    gfx.fillRect(lanes[lane] - 13, 260, 26, 40);
    gfx.strokeStyle = color('--electric');
    gfx.strokeRect(lanes[lane] - 13, 260, 26, 40);
    heart(gfx, 8, 8, 2);
    status.textContent = 'Distance ' + Math.floor(t * 20) + ' / 500';
  }

  function crashBox(item) {
    if (item.l !== lane) return false;
    if (item.kind === 'cone') return item.y < 300 && item.y + 18 > 272;
    return item.y + 40 > 260 && item.y < 300;
  }

  function tick(now) {
    if (!active) return;
    if (document.body.dataset.paused === 'yes') {
      last = now;
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const before = Math.floor(t);
    t += dt;
    if (Math.floor(t) > before) {
      obs.push({
        l: Math.floor(Math.random() * 3),
        y: -40,
        kind: Math.random() < 0.35 ? 'cone' : 'car'
      });
    }
    for (const item of obs) {
      item.y += dt * 125;
      if (crashBox(item)) {
        active = false;
        status.textContent = 'Oups! Try again.';
        draw();
        return;
      }
    }
    obs = obs.filter((item) => item.y < 320);
    draw();
    if (t >= 25) {
      active = false;
      finish();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function move(direction) {
    lane = Math.max(0, Math.min(2, lane + direction));
    draw();
  }

  function button(label, onClick) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.addEventListener('click', onClick);
    root.append(node);
    return node;
  }

  button('←', () => move(-1));
  button('Start / retry', () => {
    cancelAnimationFrame(frame);
    t = 0;
    lane = 1;
    obs = [];
    active = true;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  button('→', () => move(1));

  function onKey(event) {
    const steer = event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A' || event.key === 'q' || event.key === 'Q'
      ? -1
      : (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D' ? 1 : 0);
    if (!steer) return;
    if (event.target && event.target.closest && event.target.closest('input, textarea')) return;
    event.preventDefault();
    move(steer);
  }

  window.addEventListener('keydown', onKey);
  draw();
  status.textContent = 'Distance 0 / 500';

  return () => {
    active = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', onKey);
  };
}
