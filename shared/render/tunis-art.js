/** Original Tunis plates. Technique references only. No copied sprites. */

const SKY = {
  dawn: ['#F6D7BE', '#F3E6D4', '#E7B48A'],
  morning: ['#9FD4EE', '#E7F3F6', '#F7F4EE'],
  afternoon: ['#7EBFDE', '#D5E7EA', '#C9B48A'],
  sunset: ['#F0A36A', '#F6D2A8', '#C47A4A'],
  night: ['#1A2433', '#121810', '#0C1218']
};

function sky(g, time, sea) {
  const tone = SKY[time] || SKY.afternoon;
  g.fillStyle = tone[0];
  g.fillRect(0, 0, 320, sea ? 78 : 70);
  g.fillStyle = tone[1];
  g.fillRect(0, 0, 320, 18);
  if (time === 'night') {
    g.fillStyle = '#F4F1EA';
    g.fillRect(28, 12, 2, 2);
    g.fillRect(70, 22, 1, 1);
    g.fillRect(210, 14, 2, 1);
  } else {
    g.fillStyle = tone[2];
    g.beginPath();
    g.arc(time === 'sunset' ? 250 : 64, 24, 10, 0, Math.PI * 2);
    g.fill();
  }
}

function ground(g, color, y) {
  g.fillStyle = color;
  g.fillRect(0, y, 320, 180 - y);
  for (let row = y; row < 180; row += 8) {
    for (let x = (row / 8) % 2 ? 8 : 0; x < 320; x += 16) {
      g.fillStyle = (x / 16 + row / 8) % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(90,70,40,0.12)';
      g.fillRect(x, row, 16, 8);
      g.fillStyle = 'rgba(69,75,71,0.2)';
      g.fillRect(x, row + 7, 16, 1);
    }
  }
}

function plaster(g, x, y, w, h, wall, door) {
  g.fillStyle = 'rgba(16,36,22,0.18)';
  g.fillRect(x + 3, y + 4, w, h);
  g.fillStyle = wall;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#F7F4EE';
  g.fillRect(x, y, w, 3);
  g.fillStyle = 'rgba(120,110,96,0.25)';
  g.fillRect(x + 2, y + 8, w - 4, 1);
  g.fillRect(x + w - 4, y + 6, 1, h - 8);
  for (let row = 10; row < h - 8; row += 12) {
    g.fillStyle = '#8FB8D4';
    g.fillRect(x + 4, y + row, 6, 5);
    g.fillRect(x + w - 12, y + row, 6, 5);
    g.fillStyle = '#D0D2CC';
    g.fillRect(x + 6, y + row, 1, 5);
  }
  g.fillStyle = door;
  g.fillRect(x + Math.floor(w / 2) - 4, y + h - 16, 8, 16);
  g.fillStyle = '#E7D3A4';
  g.fillRect(x + Math.floor(w / 2) - 2, y + h - 8, 2, 2);
  g.fillStyle = '#C45B78';
  g.fillRect(x - 2, y + 6, 4, 8);
  g.fillRect(x + w - 2, y + 10, 4, 7);
}

function palm(g, x, y) {
  g.fillStyle = '#8C6239';
  g.fillRect(x + 4, y + 10, 3, 18);
  g.fillStyle = '#2F6B3A';
  g.fillRect(x, y + 6, 12, 4);
  g.fillRect(x + 2, y, 8, 6);
  g.fillStyle = '#3E8B48';
  g.fillRect(x - 4, y + 8, 6, 2);
  g.fillRect(x + 10, y + 8, 6, 2);
}

function sea(g, y, time) {
  g.fillStyle = time === 'night' ? '#1E3A4A' : time === 'sunset' ? '#C46A4A' : '#3D7A8C';
  g.fillRect(0, y, 320, 28);
  g.fillStyle = time === 'night' ? '#2A5164' : '#7EB4C6';
  g.fillRect(0, y, 320, 6);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  for (let x = 0; x < 320; x += 14) g.fillRect(x, y + 8 + (x % 8 === 0 ? 2 : 0), 6, 2);
}

function boat(g, x, y) {
  g.fillStyle = '#F4F1EA';
  g.fillRect(x, y + 6, 18, 4);
  g.fillStyle = '#8C6239';
  g.fillRect(x + 2, y + 8, 14, 2);
  g.fillStyle = '#D0D2CC';
  g.fillRect(x + 8, y, 2, 7);
  g.fillStyle = '#C45B78';
  g.fillRect(x + 10, y + 1, 5, 4);
}

function mosaic(g, y) {
  const colors = ['#2F74B5', '#F4F1EA', '#C45B78', '#E7D3A4'];
  for (let x = 0; x < 320; x += 4) {
    g.fillStyle = colors[(x / 4) % colors.length];
    g.fillRect(x, y, 4, 3);
  }
}

function detailLaMarsa(g, time) {
  const night = time === 'night';
  const warm = time === 'sunset' || time === 'dawn';
  const wall = night ? '#D8D3C8' : warm ? '#F6E2C6' : '#F7F4EE';
  const blue = night ? '#315B78' : '#2F74B5';
  const shadow = night ? 'rgba(8,14,24,0.45)' : 'rgba(69,75,71,0.22)';

  // Distant coastal apartment silhouettes and balconies.
  g.fillStyle = night ? '#263746' : '#C7C4B8';
  g.fillRect(8, 30, 34, 26);
  g.fillRect(44, 24, 28, 32);
  g.fillStyle = night ? '#E7C48A' : '#8FB8D4';
  for (let x = 14; x < 70; x += 12) {
    g.fillRect(x, 36, 5, 7);
    g.fillRect(x, 48, 5, 5);
  }
  g.fillStyle = '#777D77';
  g.fillRect(8, 29, 34, 2);
  g.fillRect(44, 23, 28, 2);

  // Café awning, striped valance and terrace furniture.
  g.fillStyle = shadow;
  g.fillRect(92, 82, 74, 5);
  g.fillStyle = blue;
  g.fillRect(90, 72, 78, 7);
  for (let x = 92; x < 168; x += 12) {
    g.fillStyle = (x / 12) % 2 ? wall : '#C45B78';
    g.fillRect(x, 79, 6, 4);
  }
  g.fillStyle = '#454B47';
  g.fillRect(100, 84, 2, 13);
  g.fillRect(158, 84, 2, 13);
  g.fillStyle = '#8C6239';
  g.fillRect(108, 91, 18, 2);
  g.fillRect(111, 93, 2, 7);
  g.fillRect(122, 93, 2, 7);
  g.fillRect(137, 91, 18, 2);
  g.fillRect(140, 93, 2, 7);
  g.fillRect(151, 93, 2, 7);

  // Seafront railing and stone promenade.
  g.fillStyle = '#777D77';
  g.fillRect(0, 119, 320, 2);
  for (let x = 4; x < 320; x += 24) g.fillRect(x, 120, 2, 12);
  g.fillStyle = '#D0D2CC';
  g.fillRect(0, 132, 320, 2);
  g.fillStyle = 'rgba(69,75,71,0.18)';
  for (let x = 0; x < 320; x += 32) g.fillRect(x, 144 + (x % 3) * 3, 18, 1);

  // Small beach details: pebbles, sea grass and a folded parasol.
  g.fillStyle = '#8C6239';
  g.fillRect(18, 163, 5, 2);
  g.fillRect(28, 168, 3, 2);
  g.fillRect(286, 158, 7, 2);
  g.fillStyle = '#3E8B48';
  g.fillRect(270, 151, 2, 12);
  g.fillRect(264, 154, 7, 2);
  g.fillRect(272, 157, 7, 2);
  g.fillStyle = '#C45B78';
  g.fillRect(244, 146, 2, 17);
  g.fillRect(238, 146, 14, 2);
  g.fillStyle = wall;
  g.fillRect(238, 148, 14, 4);

  // A few lit windows make the same place feel different after dark.
  if (night) {
    g.fillStyle = '#E7C48A';
    g.fillRect(18, 38, 4, 5);
    g.fillRect(54, 28, 5, 6);
    g.fillStyle = 'rgba(231,196,138,0.18)';
    g.fillRect(16, 44, 8, 3);
  }
}

export function paintTunisPlate(g, id, time) {
  const tone = SKY[time] || SKY.afternoon;
  if (id === 'LMS') {
    sky(g, time, true);
    sea(g, 52, time);
    g.fillStyle = '#E7C48A';
    g.fillRect(0, 76, 320, 24);
    g.fillStyle = '#F4F1EA';
    g.beginPath();
    g.arc(58, 84, 16, Math.PI, 0);
    g.arc(168, 86, 12, Math.PI, 0);
    g.fill();
    boat(g, 240, 58);
    boat(g, 270, 64);
    palm(g, 200, 62);
    plaster(g, 96, 48, 40, 36, '#F7F4EE', '#2F74B5');
    g.fillStyle = '#102416';
    g.fillRect(104, 40, 22, 8);
    g.fillStyle = '#39FF14';
    g.fillRect(108, 42, 14, 3);
    mosaic(g, 100);
  } else if (id === 'SBS') {
    sky(g, time, false);
    ground(g, '#F7F4EE', 96);
    plaster(g, 16, 28, 34, 48, '#F7F4EE', '#2F74B5');
    plaster(g, 54, 18, 30, 58, '#F4F1EA', '#42A5FF');
    plaster(g, 90, 36, 28, 40, '#EFE7DA', '#2F74B5');
    g.fillStyle = '#C9B59A';
    for (let step = 0; step < 5; step += 1) g.fillRect(130, 70 + step * 4, 18 - step, 4);
    g.fillStyle = '#3E8B48';
    g.fillRect(8, 40, 8, 4);
    g.fillStyle = '#C45B78';
    g.fillRect(150, 34, 10, 16);
    mosaic(g, 96);
    return;
  } else if (id === 'T01') {
    sky(g, time, true);
    sea(g, 58, time);
    palm(g, 8, 40);
    palm(g, 28, 48);
    palm(g, 250, 36);
    plaster(g, 180, 28, 52, 36, '#F7F4EE', '#C47A4A');
    g.fillStyle = '#8FB8D4';
    g.fillRect(196, 48, 16, 8);
    ground(g, '#C9D3B4', 96);
    return;
  } else if (id === 'CAR') {
    sky(g, time, true);
    sea(g, 64, time);
    g.fillStyle = '#CDB892';
    g.fillRect(150, 58, 70, 16);
    g.fillRect(162, 46, 12, 18);
    g.fillRect(186, 40, 10, 24);
    g.fillRect(206, 48, 8, 16);
    g.fillStyle = '#8C6239';
    g.fillRect(168, 62, 8, 12);
    palm(g, 16, 36);
    palm(g, 40, 44);
    g.fillStyle = '#E7D3A4';
    g.fillRect(0, 80, 320, 16);
  } else if (id === 'GLT') {
    sky(g, time, true);
    sea(g, 60, time);
    boat(g, 40, 62);
    boat(g, 70, 66);
    g.fillStyle = '#D0D2CC';
    g.fillRect(180, 40, 70, 28);
    g.fillStyle = '#777D77';
    g.fillRect(210, 24, 4, 20);
    g.fillRect(230, 18, 4, 26);
    g.fillStyle = '#454B47';
    g.fillRect(0, 84, 320, 8);
    g.fillStyle = '#39FF14';
    g.fillRect(196, 48, 8, 4);
  } else if (id === 'KRM') {
    sky(g, time, true);
    sea(g, 66, time);
    boat(g, 250, 68);
    g.fillStyle = '#E7D3A4';
    g.fillRect(20, 48, 36, 22);
    g.fillStyle = '#C45B78';
    g.fillRect(24, 44, 20, 4);
    plaster(g, 70, 40, 32, 30, '#F4F1EA', '#8C6239');
    g.fillStyle = '#3D7A8C';
    g.fillRect(0, 86, 320, 6);
  } else {
    sky(g, time, false);
    g.fillStyle = tone[1];
    plaster(g, 18, 30, 36, 40, '#E7D3A4', '#8C6239');
    g.fillStyle = '#C9B59A';
    g.beginPath();
    g.arc(120, 70, 22, Math.PI, 0);
    g.fill();
    g.fillStyle = '#6B4A32';
    g.fillRect(112, 70, 16, 18);
    g.fillStyle = '#2F6B3A';
    g.fillRect(200, 40, 18, 8);
    g.fillStyle = '#777D77';
    g.fillRect(230, 28, 28, 36);
    ground(g, '#C4B8A4', 96);
    return;
  }
  ground(g, id === 'LMS' ? '#E7C48A' : '#D9D3C4', 100);\n  if (id === 'LMS') detailLaMarsa(g, time);
}
