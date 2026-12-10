import { createActor } from '../characters/sprites.js';

const THEMES = {
  tunis: { sky: '#C9D7CE', sea: '#477E9B', far: '#E5DFCF', near: '#C6BA9E', road: '#777D77', door: '#FF69B4', ink: '#102416' },
  belgrade: { sky: '#C5CED6', sea: '#8AA0AE', far: '#B9B5A7', near: '#A4AAA2', road: '#626862', door: '#42A5FF', ink: '#102416' }
};

/** Side-view street. Places are doors along a sidewalk. The player walks to one. */
export function mountSideStreet(canvas, options) {
  const theme = THEMES[options.theme] || THEMES.tunis;
  const places = options.places.map((place, index) => ({ ...place, x: 70 + index * 150 }));
  const world = Math.max(canvas.width, places.length * 150 + 40);
  const actor = createActor(options.actorId || 'npc:walker');
  const crowd = [createActor('npc:walker-a'), createActor('npc:walker-b')];
  let x = (places.find((place) => place.id === options.startId) || places[0]).x + 24;
  let axis = 0;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let stopped = false;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;

  function nearest() {
    let best = null;
    for (const place of places) {
      const distance = Math.abs(x - (place.x + 24));
      if (distance < 46 && (!best || distance < best.distance)) best = { ...place, distance };
    }
    return best;
  }

  function placeAt(event) {
    const rect = canvas.getBoundingClientRect();
    const local = (event.clientX - rect.left) * canvas.width / rect.width;
    const worldX = local + Math.max(0, Math.min(world - canvas.width, x - canvas.width / 2));
    let best = null;
    for (const place of places) {
      const distance = Math.abs(worldX - (place.x + 24));
      if (distance < 50 && (!best || distance < best.distance)) best = place;
    }
    return best;
  }

  function draw(dt) {
    clock += dt;
    const cam = Math.max(0, Math.min(world - canvas.width, x - canvas.width / 2));
    g.fillStyle = theme.sky;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = theme.sea;
    g.fillRect(0, 58, canvas.width, 28);
    for (let i = 0; i < 8; i += 1) {
      g.fillStyle = i % 2 ? '#F4F1EA' : '#8EC0D0';
      g.fillRect(((i * 70 - clock * 18) % (canvas.width + 40)) - 20, 66, 16, 2);
    }
    g.fillStyle = theme.far;
    g.fillRect(0, 86, canvas.width, 46);
    for (const place of places) {
      const left = place.x - cam;
      g.fillStyle = theme.near;
      g.fillRect(left, 78, 92, 70);
      g.fillStyle = theme.ink;
      g.fillRect(left, 78, 92, 4);
      for (let row = 0; row < 2; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const lit = Math.floor(clock + place.x + col) % 5 !== 0;
          g.fillStyle = lit ? '#F4F1EA' : '#354F5D';
          g.fillRect(left + 10 + col * 22, 90 + row * 18, 10, 8);
        }
      }
      g.fillStyle = theme.door;
      g.fillRect(left + 36, 112, 18, 36);
      g.fillStyle = theme.ink;
      g.font = '9px monospace';
      g.fillText(place.label, left + 2, 74);
      if (place.mark === 'done') {
        g.fillStyle = '#39FF14';
        g.fillRect(left + 78, 84, 8, 8);
      } else if (place.mark === 'side') {
        g.fillStyle = '#42A5FF';
        g.fillText('!', left + 78, 92);
      }
    }
    g.fillStyle = theme.road;
    g.fillRect(0, 148, canvas.width, canvas.height - 148);
    g.fillStyle = '#D0D2CC';
    for (let dash = -((cam / 2) % 24); dash < canvas.width; dash += 24) g.fillRect(dash, 162, 12, 2);
    const tram = ((clock * 46) % (world + 80)) - 80 - cam;
    g.fillStyle = '#354F5D';
    g.fillRect(tram, 128, 70, 22);
    g.fillStyle = '#F4F1EA';
    g.fillRect(tram + 6, 132, 14, 8);
    g.fillRect(tram + 28, 132, 14, 8);
    crowd.forEach((person, index) => {
      const wander = 40 + ((index * 180 + clock * (18 + index * 8)) % (world - 20));
      person.set('walk');
      person.step(dt);
      person.draw(g, wander - cam, 124, 1);
    });
    const here = nearest();
    actor.set(axis ? 'walk' : 'idle');
    actor.step(dt);
    actor.draw(g, x - cam - 8, 116, 1);
    if (here) {
      g.fillStyle = theme.ink;
      g.fillRect(x - cam - 28, 104, 70, 12);
      g.fillStyle = '#D9F3D5';
      g.font = '9px monospace';
      g.fillText('ENTER', x - cam - 22, 113);
    }
    if (options.onNear) options.onNear(here);
  }

  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    if (axis) x = Math.max(24, Math.min(world - 24, x + axis * 92 * dt));
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    nearest,
    placeAt,
    setAxis(value) { axis = value; },
    focus(id) {
      const place = places.find((item) => item.id === id);
      if (place) x = place.x + 24;
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
    }
  };
}
