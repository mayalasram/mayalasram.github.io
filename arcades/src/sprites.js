const cast = new Image();
const props = new Image();
cast.src = new URL('../assets/sprites/cast.png', import.meta.url).href;
props.src = new URL('../assets/sprites/props.png', import.meta.url).href;

const CAST = {
  nika: 0, vuk: 2, ana: 4, baka: 5, neda: 6, luka: 7, marko: 8, mila: 9, dragan: 10, petar: 11
};
const PROP = { wall: 0, window: 1, water: 2, door: 3, lamp: 4, glass: 5, heart: 6 };

export function drawCast(g, id, frame, x, y) {
  const base = CAST[id];
  if (base === undefined || !cast.naturalWidth) return false;
  const column = base + ((id === 'nika' || id === 'vuk') ? (frame & 1) : 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(cast, column * 32, 0, 32, 48, Math.round(x - 16), Math.round(y - 44), 32, 48);
  return true;
}

export function drawProp(g, name, x, y, w = 16, h = 16) {
  const column = PROP[name];
  if (column === undefined || !props.naturalWidth) return false;
  g.imageSmoothingEnabled = false;
  g.drawImage(props, column * 16, 0, 16, 16, Math.round(x), Math.round(y), w, h);
  return true;
}
