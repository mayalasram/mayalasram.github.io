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

const ITEM_COLORS = {
  bread: '#C6BA9E',
  cherries: '#C45B78',
  flower: '#F49BC2',
  potion: '#7EBB89',
  cassette: '#454B47',
  cigarette: '#C3A05D',
  battery: '#E7D2A8',
  vinyl: '#303934',
  cable: '#626862',
  earplugs: '#A9DDB0',
  'rakija-glass': '#E6C36A',
  key: '#C6BA9E',
  candle: '#E7D2A8',
  photograph: '#F2F2EE'
};

export function drawItem(g, id, x, y) {
  g.imageSmoothingEnabled = false;
  if (id === 'rakija-glass') return drawProp(g, 'glass', x - 8, y - 14);
  const color = ITEM_COLORS[id] || '#C6BA9E';
  g.fillStyle = '#454B47';
  g.fillRect(x - 7, y - 15, 14, 14);
  g.fillStyle = color;
  if (id === 'cherries') {
    g.beginPath();
    g.arc(x - 3, y - 8, 3, 0, Math.PI * 2);
    g.arc(x + 3, y - 8, 3, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'flower') {
    g.fillRect(x - 1, y - 14, 2, 10);
    g.fillRect(x - 4, y - 14, 8, 4);
  } else if (id === 'cassette') {
    g.fillRect(x - 6, y - 12, 12, 8);
    g.fillStyle = '#F2F2EE';
    g.fillRect(x - 2, y - 10, 4, 4);
  } else if (id === 'bread') {
    g.fillRect(x - 6, y - 12, 12, 7);
  } else if (id === 'potion') {
    g.fillRect(x - 3, y - 14, 6, 10);
  } else if (id === 'vinyl') {
    g.beginPath();
    g.arc(x, y - 8, 6, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillRect(x - 5, y - 12, 10, 8);
  }
  return true;
}

export function drawProp(g, name, x, y, w = 16, h = 16) {
  const column = PROP[name];
  if (column === undefined || !props.naturalWidth) return false;
  g.imageSmoothingEnabled = false;
  g.drawImage(props, column * 16, 0, 16, 16, Math.round(x), Math.round(y), w, h);
  return true;
}
