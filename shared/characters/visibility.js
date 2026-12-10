export function playerMarker(g, x, feet, width) {
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#182821';
  g.fillStyle = '#F7E9AD';
  g.beginPath();
  g.ellipse(x, feet, width, 3, 0, 0, Math.PI * 2);
  g.stroke();
  g.fill();
  g.restore();
}

export function namePlate(g, name, x, y) {
  g.save();
  g.font = 'bold 10px monospace';
  const width = Math.ceil(g.measureText(name).width) + 8;
  const left = Math.max(1, Math.min(g.canvas.width - width - 1, Math.round(x - width / 2)));
  const top = Math.max(1, Math.round(y));
  g.fillStyle = '#192B25';
  g.fillRect(left, top, width, 13);
  g.fillStyle = '#FFF1D2';
  g.fillText(name, left + 4, top + 10);
  g.restore();
}
