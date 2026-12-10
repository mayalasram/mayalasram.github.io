function sky(g, top, bottom, height) {
  g.fillStyle = top;
  g.fillRect(0, 0, 320, height);
  g.fillStyle = bottom;
  g.fillRect(0, height - 10, 320, 10);
}

function pine(g, x, y) {
  g.fillStyle = '#6B4A32';
  g.fillRect(x + 4, y + 14, 3, 8);
  g.fillStyle = '#245C34';
  g.beginPath();
  g.moveTo(x + 6, y);
  g.lineTo(x + 14, y + 16);
  g.lineTo(x, y + 16);
  g.fill();
  g.fillStyle = '#3E8B48';
  g.fillRect(x + 4, y + 6, 4, 3);
}

function laundry(g, t) {
  const sway = Math.round(Math.sin(t / 500) * 2);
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
  const bird = Math.round((t / 40) % 320);
  g.fillStyle = '#102416';
  g.fillRect(bird, 18, 6, 2);
  g.fillRect((bird + 40) % 320, 26, 5, 2);
}

function wave(g, y, t) {
  g.fillStyle = 'rgba(255,255,255,0.35)';
  const shift = Math.round(Math.sin(t / 400) * 4);
  for (let x = 0; x < 320; x += 16) g.fillRect(x + shift, y + ((x / 16) % 2) * 2, 8, 2);
}

function villa(g, x, y, w, h) {
  g.fillStyle = 'rgba(16,36,22,0.15)';
  g.fillRect(x + 3, y + 4, w, h);
  g.fillStyle = '#F7F4EE';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#2F74B5';
  g.fillRect(x + 4, y + h - 12, 6, 12);
  g.fillStyle = '#8FB8D4';
  g.fillRect(x + w - 14, y + 6, 8, 6);
  g.fillStyle = '#E7D3A4';
  g.fillRect(x, y, w, 3);
}

/** District backdrops. Buildings from data are drawn afterwards by the street loop. */
export function paintDistrict(g, district, time) {
  const id = district.id;
  const coast = id === 'T01' || id === 'LMS' || id === 'SBS' || id === 'CAR' || id === 'KRM' || id === 'GLT';
  if (id === 'SBS') {
    sky(g, '#9FD0EA', '#F7F4EE', 78);
    villa(g, 18, 28, 40, 34);
    villa(g, 70, 18, 36, 40);
    g.fillStyle = '#2F74B5';
    g.fillRect(24, 50, 6, 12);
    g.fillRect(78, 42, 6, 16);
  } else if (id === 'LMS') {
    sky(g, '#8EC8E6', '#F2D7A6', 96);
    g.fillStyle = '#E7C48A';
    g.fillRect(0, 78, 320, 28);
    g.fillStyle = '#F4F1EA';
    g.beginPath();
    g.arc(64, 86, 16, Math.PI, 0);
    g.fill();
    g.beginPath();
    g.arc(230, 84, 18, Math.PI, 0);
    g.fill();
    g.fillStyle = '#C45B78';
    g.fillRect(210, 70, 22, 4);
    wave(g, 20, time);
    laundry(g, time);
  } else if (id === 'GLT' || id === 'KRM') {
    sky(g, '#8AAFC4', '#C8D0C4', 70);
    g.fillStyle = '#3D7A8C';
    g.fillRect(0, 58, 320, 22);
    wave(g, 62, time);
    g.fillStyle = '#D0D2CC';
    g.fillRect(18, 40, 34, 18);
    g.fillRect(210, 36, 48, 22);
    g.fillStyle = '#777D77';
    g.fillRect(230, 28, 4, 12);
    g.fillRect(250, 24, 4, 16);
    for (let i = 0; i < 3; i += 1) {
      g.fillStyle = '#F4F1EA';
      g.fillRect(80 + i * 28, 64, 18, 4);
    }
  } else if (id === 'CAR') {
    sky(g, '#9EC4D8', '#E7D3A4', 80);
    pine(g, 16, 24);
    pine(g, 40, 30);
    g.fillStyle = '#CDB892';
    g.fillRect(180, 48, 40, 16);
    g.fillRect(190, 40, 18, 10);
    g.fillStyle = '#8C6239';
    g.fillRect(186, 52, 8, 12);
  } else if (id === 'T01') {
    sky(g, '#87C0DE', '#D5E6C8', 70);
    pine(g, 8, 18);
    pine(g, 30, 26);
    pine(g, 250, 16);
    villa(g, 200, 24, 50, 28);
    wave(g, 18, time);
  } else {
    sky(g, '#C5C8C0', coast ? '#E7D7B0' : '#B7B2A4', 70);
    g.fillStyle = '#8C6239';
    g.fillRect(0, 64, 320, 4);
    pine(g, 12, 28);
    g.fillStyle = '#777D77';
    g.fillRect(230, 30, 40, 28);
    g.fillStyle = '#39FF14';
    g.fillRect(246, 40, 8, 5);
  }
  g.fillStyle = id === 'LMS' ? '#E7C48A' : id === 'T08' ? '#B7B2A4' : '#D9D3C4';
  g.fillRect(0, 96, 320, 84);
  g.fillStyle = 'rgba(69,75,71,0.12)';
  for (let y = 104; y < 180; y += 12) {
    g.fillRect(0, y, 320, 1);
    for (let x = (y % 24 === 8 ? 8 : 0); x < 320; x += 24) g.fillRect(x, y, 1, 12);
  }
}
