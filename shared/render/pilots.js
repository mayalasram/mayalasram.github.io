/**
 * Two comparison pilots. Plates are cached. Motion is a few rects per frame.
 * Novi Beograd: night rain, slab blocks, wet asphalt.
 * La Marsa: golden afternoon, gulf, sand, mosaic curb.
 */

function windowGrid(g, x, y, cols, rows, glow) {
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const on = (col * 3 + row * 5) % 4 !== 0;
      g.fillStyle = '#12160E';
      g.fillRect(x + col * 6, y + row * 7, 4, 4);
      g.fillStyle = on ? glow : '#2A3340';
      g.fillRect(x + col * 6 + 1, y + row * 7 + 1, 2, 2);
    }
  }
}

export function paintNoviPlate(g) {
  g.fillStyle = '#0E141C';
  g.fillRect(0, 0, 480, 256);
  g.fillStyle = '#182430';
  g.fillRect(0, 0, 480, 34);
  g.strokeStyle = '#6E7C88';
  g.beginPath();
  g.moveTo(0, 16);
  g.lineTo(480, 12);
  g.moveTo(0, 22);
  g.lineTo(480, 18);
  g.stroke();
  g.fillStyle = '#24303C';
  g.fillRect(156, 6, 34, 62);
  g.fillRect(198, 2, 26, 66);
  windowGrid(g, 160, 12, 4, 5, '#8AA0B4');
  windowGrid(g, 202, 10, 3, 5, '#E7C48A');
  g.fillStyle = '#2C3846';
  g.fillRect(6, 28, 84, 86);
  g.fillRect(98, 42, 46, 72);
  g.fillRect(246, 24, 172, 90);
  g.fillRect(426, 38, 48, 76);
  g.fillStyle = '#465464';
  g.fillRect(6, 28, 84, 4);
  g.fillRect(246, 24, 172, 5);
  g.fillRect(426, 38, 48, 3);
  for (let y = 40; y < 104; y += 14) {
    g.fillStyle = 'rgba(8,12,16,0.4)';
    g.fillRect(246, y, 172, 1);
    g.fillRect(6, y, 84, 1);
  }
  windowGrid(g, 14, 40, 11, 8, '#E7C48A');
  windowGrid(g, 104, 52, 6, 6, '#C9D6E2');
  windowGrid(g, 256, 36, 13, 8, '#E7C48A');
  windowGrid(g, 344, 36, 10, 8, '#9BB4C8');
  windowGrid(g, 432, 48, 5, 6, '#E7C48A');
  g.fillStyle = '#12181C';
  g.fillRect(246, 108, 172, 16);
  g.fillStyle = '#070A08';
  g.fillRect(270, 114, 24, 18);
  g.fillRect(368, 114, 30, 18);
  g.fillStyle = '#2A241C';
  g.fillRect(0, 124, 480, 132);
  g.fillStyle = '#3A3228';
  for (let y = 132; y < 252; y += 14) g.fillRect(0, y, 480, 1);
  g.fillStyle = '#101412';
  g.fillRect(0, 166, 480, 14);
  g.fillStyle = '#E4E2DA';
  for (let x = 6; x < 480; x += 20) g.fillRect(x, 171, 8, 2);
  g.fillStyle = 'rgba(231,196,138,0.32)';
  for (let col = 0; col < 12; col += 1) g.fillRect(258 + col * 6, 180, 2, 8);
  g.fillStyle = 'rgba(154,176,196,0.25)';
  for (let col = 0; col < 8; col += 1) g.fillRect(18 + col * 6, 154, 2, 6);
  g.fillStyle = '#142026';
  g.fillRect(34, 192, 92, 12);
  g.fillRect(280, 206, 120, 14);
  g.fillStyle = 'rgba(210,228,234,0.45)';
  g.fillRect(34, 204, 92, 2);
  g.fillRect(280, 220, 120, 3);
  g.fillStyle = '#39FF14';
  g.fillRect(440, 148, 12, 3);
  g.fillStyle = '#FF69B4';
  g.fillRect(186, 116, 32, 4);
}

export function paintNoviFront(g, now, reduced) {
  if (!reduced) {
    g.strokeStyle = 'rgba(186,206,214,0.5)';
    g.beginPath();
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 37 + now * 0.12) % 500 - 10;
      const y = (i * 23 + now * 0.32) % 270 - 8;
      g.moveTo(x, y);
      g.lineTo(x - 2, y + 8);
    }
    g.stroke();
    const glow = 0.4 + 0.6 * Math.abs(Math.sin(now / 420));
    g.fillStyle = `rgba(255,105,180,${glow})`;
    g.fillRect(186, 116, 32, 4);
    g.fillStyle = `rgba(57,255,20,${0.45 + glow * 0.4})`;
    g.fillRect(440, 148, 12, 3);
    const beam = (now / 28) % 520;
    g.fillStyle = 'rgba(231,196,138,0.22)';
    g.fillRect(beam - 20, 178, 42, 2);
  }
  g.fillStyle = 'rgba(8,14,9,0.16)';
  g.fillRect(0, 0, 480, 16);
}

export function paintMarsaPlate(g) {
  g.fillStyle = '#F3C07A';
  g.fillRect(0, 0, 320, 180);
  g.fillStyle = '#F8D7A4';
  g.fillRect(0, 0, 320, 18);
  g.fillStyle = '#E8914A';
  g.beginPath();
  g.arc(262, 26, 14, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#3E6F86';
  g.fillRect(0, 34, 320, 24);
  g.fillStyle = '#8EC0D0';
  g.fillRect(0, 34, 320, 4);
  g.fillStyle = 'rgba(255,255,255,0.4)';
  for (let x = 0; x < 320; x += 14) g.fillRect(x, 42, 6, 2);
  g.fillStyle = '#F4E2B0';
  g.fillRect(0, 58, 320, 122);
  g.fillStyle = '#F7F4EE';
  g.fillRect(104, 46, 36, 10);
  g.fillStyle = '#C45B78';
  g.fillRect(112, 42, 16, 4);
  g.fillStyle = '#8C6239';
  g.fillRect(118, 56, 2, 8);
  g.fillStyle = '#2F6B3A';
  g.fillRect(6, 18, 30, 5);
  g.fillRect(12, 12, 18, 8);
  g.fillStyle = '#1E4A28';
  g.fillRect(18, 22, 3, 16);
  const colors = ['#2F74B5', '#F4F1EA', '#C45B78', '#E7D3A4'];
  for (let x = 0; x < 320; x += 4) {
    g.fillStyle = colors[(x / 4) % 4];
    g.fillRect(x, 92, 4, 4);
  }
  for (let y = 108; y < 176; y += 12) {
    g.fillStyle = 'rgba(140,98,57,0.16)';
    g.fillRect(0, y, 320, 1);
  }
  g.fillStyle = 'rgba(90,50,20,0.32)';
  g.fillRect(16, 122, 52, 8);
  g.fillRect(198, 134, 70, 10);
}

export function paintMarsaFront(g, now, reduced) {
  const sway = reduced ? 0 : Math.round(Math.sin(now / 700) * 3);
  g.fillStyle = '#F4F1EA';
  g.fillRect(124 + sway, 28, 10, 7);
  g.fillStyle = '#42A5FF';
  g.fillRect(136 - sway, 28, 9, 7);
  g.fillStyle = '#C45B78';
  g.fillRect(148 + sway, 30, 8, 6);
  if (!reduced) {
    const glint = 8 + Math.round((now / 160) % 18);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.fillRect(glint * 8, 40, 10, 2);
    g.fillStyle = '#102416';
    const bird = Math.round((now / 50) % 300);
    g.fillRect(bird, 16, 6, 2);
  }
  g.fillStyle = 'rgba(224,140,70,0.1)';
  g.fillRect(0, 152, 320, 28);
}
