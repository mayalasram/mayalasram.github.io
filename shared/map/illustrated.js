import { drawPose } from '../characters/sprites.js';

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
export function paintTunisMap(g, nodes, character) {
  const w = g.canvas.width;
  const h = g.canvas.height;
  band(g, '#F2E2C4', 0, h, w);
  band(g, '#8EC8E6', 0, 28, w);
  g.fillStyle = '#2F7494';
  g.beginPath();
  g.moveTo(w, 0);
  g.lineTo(w, h);
  g.lineTo(210, h);
  g.lineTo(188, 150);
  g.lineTo(230, 112);
  g.lineTo(176, 78);
  g.lineTo(214, 28);
  g.lineTo(168, 0);
  g.closePath();
  g.fill();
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
  g.fillStyle = '#39FF14';
  g.fillRect(208, 100, 6, 4);
  g.fillStyle = '#102416';
  g.font = '10px monospace';
  g.fillText('MEDITERRANEAN', 214, 14);
  g.fillStyle = '#F4F1EA';
  g.fillText('SEA', 262, 70);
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
  g.fillText('COAST ROAD', 8, 168);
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
      g.strokeStyle = '#39FF14';
      g.strokeRect(node.x - 3, node.y - 3, 20, 20);
      drawPose(g, character || 'Zoufri', 'idle', 0, node.x - 18, node.y - 8, 1);
    }
    g.fillStyle = '#F4F1EA';
    g.fillRect(node.x - 2, node.y + 16, Math.min(86, node.name.length * 6 + 6), 12);
    g.fillStyle = '#102416';
    g.font = '10px monospace';
    g.fillText(node.name, node.x, node.y + 26);
    if (node.badge) {
      g.fillStyle = node.badgeColor || '#FF69B4';
      g.fillText(node.badge, node.x + 16, node.y + 10);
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
  band(g, '#C5C8C0', 0, h, w);
  g.fillStyle = '#6E93A8';
  g.fillRect(0, 0, w, 18);
  g.fillRect(0, h - 28, w, 28);
  g.fillStyle = '#8AA8B8';
  g.fillRect(0, 18, 70, h - 46);
  g.fillStyle = '#D0D2CC';
  g.fillRect(8, h - 34, 120, 6);
  g.fillStyle = '#777D77';
  g.fillRect(8, h - 36, 120, 2);
  for (let x = 16; x < w; x += 28) {
    g.fillStyle = '#B7B9B3';
    const bh = 22 + (x % 5) * 4;
    g.fillRect(x, 22, 16, bh);
    g.fillStyle = '#42A5FF';
    g.fillRect(x + 3, 28, 3, 4);
    g.fillRect(x + 9, 28, 3, 4);
    g.fillStyle = '#FF69B4';
    if (x % 56 === 16) g.fillRect(x + 4, 22 + bh, 8, 2);
  }
  g.strokeStyle = '#F4F1EA';
  g.beginPath();
  g.moveTo(20, 40);
  g.lineTo(120, 70);
  g.lineTo(220, 90);
  g.lineTo(340, 80);
  g.lineTo(450, 120);
  g.stroke();
  g.fillStyle = '#102416';
  g.font = '10px monospace';
  g.fillText('SAVA', 8, h - 8);
  g.fillText('DANUBE', 8, 12);
  places.forEach((place) => {
    if (!place.playable) {
      g.fillStyle = '#9BA19A';
      g.fillRect(place.x, place.y, 8, 6);
      return;
    }
    block(g, place.x - 6, place.y - 14, 18, 12, place.here ? '#E7E4DC' : '#D0D2CC', '#454B47');
    g.fillStyle = place.color;
    g.fillRect(place.x, place.y, 10, 10);
    g.strokeStyle = place.here ? '#39FF14' : '#102416';
    g.strokeRect(place.x - 2, place.y - 2, 14, 14);
    if (place.here) drawPose(g, character || 'nika', 'idle', 1, place.x - 16, place.y - 10, 1);
    g.fillStyle = '#F4F1EA';
    const label = place.name + (place.badge ? ' ' + place.badge : '');
    g.fillRect(place.x + 12, place.y - 2, Math.min(120, label.length * 6 + 4), 12);
    g.fillStyle = '#102416';
    g.fillText(label, place.x + 14, place.y + 8);
  });
}
