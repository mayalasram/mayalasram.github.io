function token(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function speechBubble(ctx, x, y, text) {
  const label = String(text || '…').slice(0, 18);
  ctx.save();
  ctx.font = '10px monospace';
  const width = Math.max(28, label.length * 6 + 10);
  ctx.fillStyle = token('--phosphor', '#080E09');
  ctx.fillRect(x, y, width, 16);
  ctx.strokeStyle = token('--electric', '#39FF14');
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 15);
  ctx.fillStyle = token('--acid', '#B6FF00');
  ctx.fillText(label, x + 4, y + 11);
  ctx.restore();
}

export function contour(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = token('--electric', '#39FF14');
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}
