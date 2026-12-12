import { paintBelgradeMap, paintTunisMap } from './illustrated.js?v=player1';

export function mapViewControls(view, changeView) {
  const group = document.createElement('div');
  group.className = 'map-walk-controls';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Map view');
  for (const [id, label] of [['overview', 'Top-down map'], ['side', 'Side view']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(id === view));
    button.addEventListener('click', () => {
      if (id !== view) changeView(id);
    });
    group.append(button);
  }
  return group;
}

export function mountOverview(canvas, { theme, places, landmarks = [], startId, actorId, onNear }) {
  const tunis = theme === 'tunis';
  const paint = tunis ? paintTunisMap : paintBelgradeMap;
  const center = tunis ? 7 : 5;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  canvas.dataset.mapView = 'overview';
  canvas.style.touchAction = 'pan-y';
  let selected = Math.max(0, places.findIndex((place) => place.id === startId));

  function nearest() { return places[selected]; }

  function selectDirection([dx, dy]) {
    const origin = nearest();
    let best = selected;
    let score = Infinity;
    places.forEach((place, index) => {
      const x = place.x - origin.x;
      const y = place.y - origin.y;
      const forward = x * dx + y * dy;
      if (forward <= 0) return;
      const sideways = Math.abs(x * dy - y * dx);
      const cost = Math.hypot(x, y) + sideways * 0.8;
      if (cost < score) { best = index; score = cost; }
    });
    if (best === selected) return;
    selected = best;
    draw();
  }

  function draw() {
    const current = nearest();
    const markers = places.map((place, index) => ({
      ...place,
      name: place.label,
      playable: true,
      here: selected === index,
      selected: selected === index,
      color: place.mark === 'done' ? '#39FF14' : place.mark === 'side' ? '#42A5FF' : '#FF69B4',
      badge: place.mark === 'side' ? '!' : '',
      badgeColor: '#42A5FF'
    }));
    paint(g, [...landmarks, ...markers], actorId);
    onNear(current, current.label + (current.mark === 'done' ? ' · Completed' : current.mark === 'side' ? ' · Optional encounter' : '') + ' · Space or Enter to visit.');
  }

  function placeAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    let best = null;
    let range = 20;
    for (const place of places) {
      const distance = Math.hypot(place.x + center - x, place.y + center - y);
      if (distance < range) {
        range = distance;
        best = place;
      }
    }
    return best;
  }

  draw();
  return {
    nearest,
    placeAt,
    selectDirection
  };
}
