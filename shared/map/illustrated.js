import {gfLabel} from '../locale/lang.mjs';
import {landscape} from '../render/landscape.js';
import { drawMapPlayer } from '../characters/sprites.js?v=field1';

function band(g, color, y, h, w) {
  g.fillStyle = color;
  g.fillRect(0, y, w, h);
}

function block(g, x, y, w, h, wall, door) {
  g.fillStyle = 'rgba(16,36,22,0.18)';
  g.fillRect(x + 2, y + 3, w, h);
  g.fillStyle = wall;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#E7E4DC';
  g.fillRect(x, y, w, 2);
  g.fillStyle = door;
  g.fillRect(x + Math.floor(w / 2) - 2, y + h - 8, 4, 8);
  g.fillStyle = '#8FB8D4';
  g.fillRect(x + 2, y + 3, 3, 3);
  g.fillRect(x + w - 5, y + 3, 3, 3);
}

function tree(g, x, y) {
  g.fillStyle = '#6B4A32';
  g.fillRect(x + 3, y + 8, 2, 6);
  g.fillStyle = '#2F6B3A';
  g.fillRect(x, y + 4, 8, 4);
  g.fillRect(x + 1, y, 6, 5);
  g.fillStyle = '#3E8B48';
  g.fillRect(x + 2, y + 2, 3, 2);
}

function boat(g, x, y) {
  g.fillStyle = '#F4F1EA';
  g.fillRect(x, y + 4, 16, 3);
  g.fillStyle = '#42A5FF';
  g.fillRect(x + 7, y, 2, 5);
  g.fillStyle = '#D0D2CC';
  g.fillRect(x + 9, y + 1, 4, 3);
}

/**
 * Illustrated Tunis coast in the existing 320×180 district coordinate space.
 * nodes: { x, y, name, color, badge, badgeColor, selected, terrain }
 */
function mapGrid(g, color) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.setLineDash([2, 5]);
  g.beginPath();
  for (let x = 24; x < g.canvas.width; x += 24) {
    g.moveTo(x, 0);
    g.lineTo(x, g.canvas.height);
  }
  for (let y = 24; y < g.canvas.height; y += 24) {
    g.moveTo(0, y);
    g.lineTo(g.canvas.width, y);
  }
  g.stroke();
  g.restore();
}

function compass(g, x, y) {
  g.save();
  g.fillStyle = '#19352E';
  g.fillRect(x, y, 23, 33);
  g.fillStyle = '#F9EAC5';
  g.font = 'bold 9px monospace';
  gfLabel(g, 'N', x + 8, y + 10);
  g.beginPath();
  g.moveTo(x + 11, y + 13);
  g.lineTo(x + 16, y + 26);
  g.lineTo(x + 11, y + 23);
  g.lineTo(x + 6, y + 26);
  g.closePath();
  g.fill();
  g.restore();
}

export function paintTunisMap(g, nodes, character) {
  const w = g.canvas.width;
  const h = g.canvas.height;
  band(g, '#F2E2C4', 0, h, w);
  band(g, '#8EC8E6', 0, 28, w);
  g.fillStyle = '#2F7494';
  g.beginPath();
  g.moveTo(w, 0);
  g.lineTo(w, h);
  g.lineTo(257, h);
  g.lineTo(248, 147);
  g.lineTo(259, 116);
  g.lineTo(190, 100);
  g.lineTo(176, 83);
  g.lineTo(220, 55);
  g.lineTo(263, 22);
  g.lineTo(265, 0);
  g.closePath();
  g.fill();
  const {box,rand,disc}=landscape(g);
  for(let i=0;i<135;i++)box(266+rand(54),rand(h),2+rand(10),1,'#96ece59a');
  for(let i=0;i<82;i++){
    const x=rand(172),y=30+rand(119);
    box(x+2,y+3,10,6,'#93657470');box(x,y,10,7,'#b99487');
    box(x,y,10,4,'#fff3d7');box(x+3,y+4,2,3,'#2b5684');
    if(i%3===0){disc(x-4,y,3,'#396161');disc(x-5,y-1,2,'#719168')}
  }
  mapGrid(g, '#6A9CAB75');
  g.fillStyle = '#E7D7B0';
  g.fillRect(150, 128, 70, 10);
  for (let i = 0; i < 5; i += 1) boat(g, 250 + (i % 3) * 18, 36 + i * 22);
  tree(g, 250, 8);
  tree(g, 268, 18);
  tree(g, 20, 70);
  block(g, 24, 48, 22, 16, '#F4F1EA', '#2F74B5');
  block(g, 48, 58, 18, 14, '#F7F4EE', '#42A5FF');
  block(g, 70, 96, 26, 18, '#E7D3A4', '#8C6239');
  block(g, 40, 118, 16, 12, '#D9C7A2', '#6E5344');
  g.fillStyle = '#777D77';
  g.fillRect(200, 96, 28, 16);
  g.fillStyle = '#00FF68';
  g.fillRect(208, 100, 6, 4);
  g.fillStyle = '#102416';
  g.font = '10px monospace';
  gfLabel(g, 'GULF OF TUNIS', 193, 14);
  compass(g, 7, 7);
  g.fillStyle = '#F4F1EA';
  gfLabel(g, 'SEA', 262, 70);
  g.strokeStyle = '#E7D3A4';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(20, 150);
  g.lineTo(90, 120);
  g.lineTo(160, 90);
  g.lineTo(210, 70);
  g.stroke();
  g.lineWidth = 1;
  g.fillStyle = '#2F6B3A';
  g.fillRect(8, 150, 28, 8);
  g.fillStyle = '#102416';
  gfLabel(g, 'COAST ROAD', 8, 168);
  g.strokeStyle = '#F4F1EA';
  g.lineWidth = 3;
  g.beginPath();
  nodes.forEach((node, i) => {
    if (i === 0) g.moveTo(node.x + 7, node.y + 7);
    else g.lineTo(node.x + 7, node.y + 7);
  });
  g.stroke();
  g.lineWidth = 1;
  nodes.forEach((node) => {
    if (node.terrain === 'harbour') boat(g, node.x - 4, node.y + 12);
    if (node.terrain === 'pine') tree(g, node.x - 10, node.y - 16);
    if (node.terrain === 'medina' || node.terrain === 'coast') {
      block(g, node.x - 12, node.y - 16, 14, 12, '#F4F1EA', node.terrain === 'medina' ? '#2F74B5' : '#C47A4A');
    }
    g.fillStyle = node.color;
    g.fillRect(node.x, node.y, 14, 14);
    g.strokeStyle = '#102416';
    g.strokeRect(node.x, node.y, 14, 14);
    if (node.selected) {
      g.strokeStyle = '#00FF68';
      g.strokeRect(node.x - 3, node.y - 3, 20, 20);
      drawMapPlayer(g, character || 'Zoufri', 'idle', 0, node.x - 18, node.y - 8, 1);
    }
    g.fillStyle = '#F4F1EA';
    g.fillRect(node.x - 2, node.y + 16, Math.min(86, node.name.length * 6 + 6), 12);
    g.fillStyle = '#102416';
    g.font = '10px monospace';
    gfLabel(g, node.name, node.x, node.y + 26);
    if (node.badge) {
      g.fillStyle = node.badgeColor || '#FF69B4';
      gfLabel(g, node.badge, node.x + 16, node.y + 10);
    }
  });
}

/**
 * Illustrated Belgrade. locations use x,y already in canvas pixels.
 * fields: x, y, name, playable, color, badge, badgeColor, here
 */
export function paintBelgradeMap(g, places, character) {
  const w = g.canvas.width;
  const h = g.canvas.height;
  const {box,rand,disc}=landscape(g);
  band(g, '#c1afac', 0, h, w);
  for(let i=0;i<220;i++){
    const x=rand(w),y=rand(h);
    box(x+3,y+3,13,7,'#59476059');box(x,y,13,7,'#736a7e');
    box(x,y,13,3,'#eed1b7');box(x+3,y+4,6,1,'#ffbf89');
    if(i%2===1){disc(x-4,y,4,'#36515a');disc(x-5,y-1,3,'#638177')}
  }
  mapGrid(g, '#66807A75');
  g.fillStyle = '#A8B99A';
  for (const [x, y, width, height] of [[8, 42, 78, 40], [118, 50, 32, 22], [195, 145, 62, 40], [365, 32, 85, 30]]) {
    g.fillRect(x, y, width, height);
    for(let i=0;i<width/3;i++){
      const a=x+rand(width),b=y+rand(height);
      disc(a,b,4,'#39545b');disc(a-1,b-1,3,'#6a886f');box(a-2,b-3,3,1,'#a6b97d');
    }
  }

  g.save();
  g.lineJoin = 'round';
  function line(color, width, points) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(...points[0]);
    for (const point of points.slice(1)) g.lineTo(...point);
    g.stroke();
  }

  line('#42768b', 19, [[0, 29], [90, 46], [155, 29], [240, 42], [w, 24]]);
  line('#42768b', 19, [[155, 29], [115, 91], [145, 133], [100, h]]);
  for (const road of [
    [[22, 105], [440, 105]], [[160, 45], [310, 190]], [[230, 65], [455, 165]],
    [[45, 145], [120, 145]], [[135, 92], [210, 92]]
  ]) line('#F0EEE5', 4, road);
  g.restore();

  for (let y = 55; y < 185; y += 17) {
    for (let x = 170; x < 460; x += 21) {
      if ((x + y) % 5 === 0 || Math.abs(y - 105) < 9) continue;
      g.fillStyle = '#645c71';
      g.fillRect(x, y, 12, 9);
      g.fillStyle = '#edd3bc';
      g.fillRect(x, y, 12, 2);
      g.fillStyle = '#ffcc91';
      g.fillRect(x + 3, y + 4, 2, 3);
      g.fillRect(x + 8, y + 4, 2, 3);
    }
  }
  g.fillStyle = '#6E8F78';
  g.fillRect(250, 118, 36, 18);
  g.fillStyle = '#354F5D';
  g.font = '10px monospace';
  gfLabel(g, 'DANUBE', 310, 37);
  gfLabel(g, 'SAVA', 75, 110);
  gfLabel(g, 'PARK', 252, 130);
  gfLabel(g, 'NOVI BEOGRAD', 8, 166);
  gfLabel(g, 'BELGRADE', 240, 185);
  compass(g, w - 30, h - 42);
  places.forEach((place) => {
    if (!place.playable) {
      g.fillStyle = '#9BA19A';
      g.fillRect(place.x, place.y, 8, 6);
      return;
    }
    block(g, place.x - 6, place.y - 14, 18, 12, place.here ? '#E7E4DC' : '#D0D2CC', '#454B47');
    g.fillStyle = place.color;
    g.fillRect(place.x, place.y, 10, 10);
    g.strokeStyle = place.here ? '#00FF68' : '#102416';
    g.strokeRect(place.x - 2, place.y - 2, 14, 14);
    if (place.here) drawMapPlayer(g, character || 'nika', 'idle', 1, place.x - 16, place.y - 10, 1);
    g.fillStyle = '#F4F1EA';
    const label = place.name + (place.badge ? ' ' + place.badge : '');
    g.fillRect(place.x + 12, place.y - 2, Math.min(120, label.length * 6 + 4), 12);
    g.fillStyle = '#102416';
    gfLabel(g, label, place.x + 14, place.y + 8);
  });
}
