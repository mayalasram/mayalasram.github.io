import {square} from './district-art.js';
/** Original Belgrade plates. Concrete, rivers, clubs. Not a recolored coast. */

const SKY = {
  dawn: '#E7C7B0',
  morning: '#C5D5DE',
  afternoon: '#B7C4C8',
  sunset: '#E09A6A',
  night: '#1A2030'
};

const ROOM = {
  trg: { wall: '#C4B8A8', floor: '#C5C8C0', accent: '#8C6239' },
  dimm: { wall: '#3A4440', floor: '#2C3330', accent: '#FF69B4' },
  drugstore: { wall: '#3A4448', floor: '#2A3130', accent: '#00FF68' },
  zemun: { wall: '#C9B59A', floor: '#C6B89A', accent: '#6E5344' },
  cukarica: { wall: '#B7B9B3', floor: '#C5C8C0', accent: '#777D77' }
};

function facade(g, x, y, palette, time, club) {
  g.fillStyle = palette.wall;
  g.fillRect(x, y, 16, 16);
  g.fillStyle = club ? '#535B59' : '#E7E4DC';
  g.fillRect(x, y, 16, 2);
  g.fillStyle = 'rgba(16,36,22,0.2)';
  g.fillRect(x + 15, y, 1, 16);
  if ((x / 16 + y / 16) % 5 === 0) {
    g.fillStyle = 'rgba(80,70,60,0.35)';
    g.fillRect(x + 2, y + 7, 4, 1);
  }
  g.fillStyle = '#454B47';
  g.fillRect(x + 3, y + 4, 10, 8);
  const lit = time === 'night' || time === 'sunset' || club;
  g.fillStyle = lit ? (club ? palette.accent : '#E7C48A') : '#7796A7';
  g.fillRect(x + 4, y + 5, 8, 6);
  g.fillStyle = '#D0D2CC';
  g.fillRect(x + 7, y + 5, 1, 6);
  if ((x / 16) % 4 === 0) {
    g.fillStyle = '#777D77';
    g.fillRect(x + 6, y - 3, 1, 3);
  }
}

function floor(g, x, y, palette, room, col, row) {
  g.fillStyle = (col + row) % 2 ? palette.floor : '#B7B4AA';
  if (room === 'dimm' || room === 'drugstore') g.fillStyle = (col + row) % 2 ? '#2C3330' : '#343C38';
  g.fillRect(x, y, 16, 16);
  g.fillStyle = room === 'dimm' || room === 'drugstore' ? 'rgba(57,255,20,0.06)' : 'rgba(69,75,71,0.14)';
  if ((row + col) % 3 === 0) g.fillRect(x + 2, y + 6, 5, 1);
  if ((col * 3 + row) % 7 === 0) {
    g.fillStyle = 'rgba(16,36,22,0.18)';
    g.fillRect(x + 8, y + 9, 3, 1);
  }
  const shade=(row*107+col*67)%13;
  if(room==='trg'){
    g.fillStyle=['#857884','#91808a','#8f8188','#867985'][shade%4];
    g.fillRect(x,y,16,16);
    g.fillStyle='#413b5344';g.fillRect(x,y,16,1);g.fillRect(x,y,1,16);
    g.fillStyle='#ffd8aa55';g.fillRect(x+1,y+1,14,1);
    if(row===4){g.fillStyle='#1f203467';g.fillRect(x,y,16,6)}
    if(Math.abs(col-18)<2+row/4){
      g.fillStyle='#ffc88b48';g.fillRect(x,y+shade,13,2);
    }
  }
  g.fillStyle='#29223542';g.fillRect(x+shade,y+3,3,1);
  g.fillStyle='#ffdfbe48';g.fillRect(x+2,y+shade,5,1);
  if (room === 'trg' && row === 8) {
    g.fillStyle = '#777D77';
    g.fillRect(x, y + 6, 16, 2);
    g.fillStyle = '#F4F1EA';
    g.fillRect(x + 4, y + 6, 3, 2);
  }
}

export function paintBelgradePlate(g, room, rows, time) {
  const palette = ROOM[room] || ROOM.cukarica;
  const club = room === 'dimm' || room === 'drugstore';
  g.fillStyle = SKY[time] || SKY.afternoon;
  g.fillRect(0, 0, 480, 256);
  if (!club) {
    g.fillStyle = time === 'night' ? '#2A3340' : '#9AA7A8';
    for (let i = 0; i < 8; i += 1) {
      const h = 28 + (i % 4) * 10;
      g.fillRect(i * 62, 8, 40, h);
      g.fillStyle = time === 'night' ? '#E7C48A' : '#D0D2CC';
      g.fillRect(i * 62 + 6, 14, 4, 4);
      g.fillRect(i * 62 + 16, 14, 4, 4);
      g.fillStyle = time === 'night' ? '#2A3340' : '#9AA7A8';
    }
  }
  if (room === 'zemun') {
    g.fillStyle = time === 'night' ? '#1E3A4A' : '#6E93A8';
    g.fillRect(0, 200, 480, 56);
    g.fillStyle = '#D0D2CC';
    g.fillRect(80, 188, 70, 8);
    g.fillRect(80, 176, 4, 16);
    g.fillRect(146, 176, 4, 16);
  }
  for (let row = 0; row < rows.length; row += 1) {
    for (let col = 0; col < rows[row].length; col += 1) {
      const cell = rows[row][col];
      const x = col * 16;
      const y = row * 16;
      if (cell === '#') {
        if (row < 4) facade(g, x, y, palette, time, club);
        else {
          g.fillStyle = palette.wall;
          g.fillRect(x, y, 16, 16);
          g.fillStyle = 'rgba(255,255,255,0.14)';
          g.fillRect(x, y, 16, 2);
          g.fillStyle = 'rgba(16,36,22,0.15)';
          g.fillRect(x, y + 14, 16, 2);
        }
      } else if (cell === '~') {
        g.fillStyle = time === 'night' ? '#1E3A4A' : '#6E93A8';
        g.fillRect(x, y, 16, 16);
        g.fillStyle = 'rgba(255,255,255,0.28)';
        g.fillRect(x, y + ((col + row) % 2) * 4, 8, 2);
      } else floor(g, x, y, palette, room, col, row);
    }
  }
  if (room === 'trg') square(g,time);
  if(club){
    // Cable trays, LED ladders and acoustic panels stay on existing solid walls.
    for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
      if(rows[i][j]!=='#')continue;
      const x=j*16,y=i*16;
      g.fillStyle='#262339';g.fillRect(x,y,16,16);
      for(let a=2;a<15;a+=4){
        g.fillStyle='#45435c';g.fillRect(x+a,y+2,2,11);
        g.fillStyle=palette.accent;g.fillRect(x+a,y+12-((j+a+i)%9),2,2);
      }
      g.fillStyle='#736879';g.fillRect(x,y+14,16,1);
    }
  }
  if (club) {
    g.fillStyle = palette.accent;
    g.fillRect(16, 8, 36, 6);
    g.fillStyle = '#102416';
    g.font = '8px monospace';
    g.fillText(room === 'dimm' ? 'DIMM' : 'SHOP', 18, 14);
  }
  if (room === 'cukarica') {
    g.fillStyle = '#C45B78';
    g.fillRect(200, 36, 10, 6);
    g.fillStyle = '#F4F1EA';
    g.fillRect(214, 36, 8, 6);
  }
}
