export function arcadeSurface(width, height, paint) {
  const texture = document.createElement('canvas');
  texture.width = width;
  texture.height = height;
  paint(texture.getContext('2d'));
  return texture;
}

export function stipple(g, x, y, width, height, color, spacing = 7) {
  g.fillStyle = color;
  for (let row = 2; row < height; row += spacing) {
    for (let column = 2 + row % 3; column < width; column += spacing) {
      const offset = (column * 3 + row * 5 + x + y) % 3;
      g.fillRect(x + column, y + row, offset + 1, 1);
    }
  }
}
