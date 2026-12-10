import { publishClimate, sampleClimate } from '../../shared/render/climate.js';
import { blitPlate, paintFront, paintWeather } from '../../shared/render/plates.js';
import { paintTunisPlate } from '../../shared/render/tunis-art.js';
import { paintMarsaFront, paintMarsaPlate } from '../../shared/render/pilots.js';

publishClimate();

/** Cached district plate, then cheap sky, weather, and wind. Gameplay blocks are drawn by explore.js. */
export function paintDistrict(g, district, time) {
  const climate = sampleClimate(time, district.id, 'tunis');
  if (district.id === 'LMS') {
    blitPlate(g, 'tunis:LMS:pilot-afternoon', (pg) => paintMarsaPlate(pg));
    g.canvas.dataset.climate = 'afternoon:clear';
    g.canvas.dataset.pilot = 'la-marsa';
    return;
  }
  blitPlate(g, `tunis:${district.id}:${climate.time}`, (pg) => paintTunisPlate(pg, district.id, climate.time));
  const sway = climate.reduced ? 0 : Math.round(Math.sin(time / 500) * (climate.weather === 'wind' ? 3 : 1));
  if (district.id === 'LMS' || district.id === 'SBS') {
    g.strokeStyle = '#777D77';
    g.beginPath();
    g.moveTo(120, 42);
    g.lineTo(190, 42);
    g.stroke();
    g.fillStyle = '#FF69B4';
    g.fillRect(128 + sway, 43, 8, 6);
    g.fillStyle = '#F4F1EA';
    g.fillRect(148 - sway, 43, 8, 6);
    g.fillStyle = '#42A5FF';
    g.fillRect(168 + sway, 43, 8, 6);
  }
  if (!climate.reduced && district.id !== 'T08') {
    const bird = Math.round((time / 40) % 320);
    g.fillStyle = climate.time === 'night' ? '#D0D2CC' : '#102416';
    g.fillRect(bird, 16, 6, 2);
  }
  g.canvas.dataset.climate = climate.time + ':' + climate.weather;
}

export function paintDistrictFront(g, district, time) {
  if (district.id === 'LMS') {
    paintMarsaFront(g, time, sampleClimate(time, district.id, 'tunis').reduced);
    return;
  }
  const climate = sampleClimate(time, district.id, 'tunis');
  paintWeather(g, climate, time);
  paintFront(g, climate, time);
}
