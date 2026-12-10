const cache = new Map();

export function blitPlate(g, key, paint) {
  let plate = cache.get(key);
  if (!plate || plate.width !== g.canvas.width || plate.height !== g.canvas.height) {
    plate = document.createElement('canvas');
    plate.width = g.canvas.width;
    plate.height = g.canvas.height;
    const pg = plate.getContext('2d');
    pg.imageSmoothingEnabled = false;
    paint(pg, plate.width, plate.height);
    cache.set(key, plate);
    if (cache.size > 16) cache.delete(cache.keys().next().value);
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(plate, 0, 0);
}

export function plateCount() {
  return cache.size;
}

const RAIN = Array.from({ length: 48 }, (_, i) => [(i * 37) % 480, (i * 19) % 256, 4 + (i % 5)]);

export function paintWeather(g, climate, now) {
  const width = g.canvas.width;
  const height = g.canvas.height;
  const reduced = climate.reduced;
  const wind = climate.weather === 'wind' ? 1 : climate.weather === 'heavy' ? 0.4 : 0;
  if (climate.weather === 'cloudy' || climate.weather === 'rain' || climate.weather === 'heavy' || climate.weather === 'fog') {
    g.fillStyle = climate.time === 'night' ? 'rgba(8,14,9,0.18)' : 'rgba(69,75,71,0.12)';
    g.fillRect(0, 0, width, height);
  }
  if (climate.weather === 'fog') {
    g.fillStyle = 'rgba(208,210,204,0.28)';
    g.fillRect(0, height * 0.35, width, height * 0.4);
  }
  if (!reduced && (climate.weather === 'rain' || climate.weather === 'heavy')) {
    const count = climate.weather === 'heavy' ? 40 : 22;
    g.strokeStyle = climate.time === 'night' ? 'rgba(180,200,210,0.45)' : 'rgba(70,110,130,0.45)';
    g.beginPath();
    for (let i = 0; i < count; i += 1) {
      const drop = RAIN[i];
      const x = (drop[0] + now * (0.12 + wind) + i * 3) % (width + 20) - 10;
      const y = (drop[1] + now * (0.28 + wind)) % (height + 16) - 8;
      g.moveTo(x, y);
      g.lineTo(x - 2 - wind * 3, y + drop[2]);
    }
    g.stroke();
    g.fillStyle = 'rgba(80,120,140,0.18)';
    for (let x = 8; x < width; x += 36) g.fillRect(x, height - 28, 18, 2);
  }
  if (climate.time === 'night' || climate.time === 'sunset') {
    g.fillStyle = climate.time === 'night' ? 'rgba(231,196,138,0.16)' : 'rgba(226,138,90,0.1)';
    for (let x = 24; x < width; x += 70) g.fillRect(x, 18, 2, 6);
  }
  if (climate.blend > 0) {
    g.fillStyle = `rgba(16,36,22,${(climate.blend * 0.18).toFixed(3)})`;
    g.fillRect(0, 0, width, height);
  }
}

export function paintFront(g, climate, now) {
  if (climate.weather !== 'wind' && climate.weather !== 'heavy') return;
  const sway = climate.reduced ? 0 : Math.round(Math.sin(now / 280) * (climate.weather === 'wind' ? 3 : 1));
  g.fillStyle = 'rgba(16,36,22,0.35)';
  g.fillRect(0, 8 + sway, g.canvas.width, 2);
}
