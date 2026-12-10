const TURQUOISE = '#5283A0';
const STONE = '#D8C9AA';
const INK = '#454B47';

function polygon(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.closePath();
  g.fill();
}

function rect(g, color, x, y, width, height) {
  g.fillStyle = color;
  g.fillRect(x, y, width, height);
}

function tree(g, x, y, pine = false) {
  rect(g, '#695E48', x - 2, y - 22, 4, 22);
  if (pine) polygon(g, '#386047', [[x - 14, y - 13], [x, y - 50], [x + 14, y - 13]]);
  else {
    rect(g, '#557558', x - 13, y - 36, 26, 18);
    rect(g, '#6C8861', x - 8, y - 45, 16, 12);
  }
}

function house(g, x, ground, width, height, wall, roof, windowColor) {
  rect(g, wall, x, ground - height, width, height);
  rect(g, roof, x - 2, ground - height - 4, width + 4, 5);
  for (let wx = x + 8; wx < x + width - 10; wx += 15) {
    rect(g, windowColor, wx, ground - height + 11, 7, 12);
  }
}

function water(g, x, width, clock, ground) {
  rect(g, TURQUOISE, x, ground - 64, width, 54);
  for (let wave = x + 8 + clock % 2 * 10; wave < x + width - 18; wave += 36) {
    rect(g, '#A8C6CB', wave, ground - 44 + (Math.floor(wave / 36) % 3) * 7, 18, 2);
  }
}

export function drawDistrict(g, section, x, width, ground, clock) {
  const kind = section.terrain;
  const at = (fraction) => x + width * fraction;
  rect(g, ['park','pines'].includes(kind) ? '#A1AB83' : STONE, x, ground - 30, width, 30);
  if (['port', 'rail', 'coast', 'quay', 'bridge'].includes(kind)) water(g, x, width, clock, ground);

  if (kind === 'port') {
    polygon(g, '#F1E7D5', [[at(.08), ground - 42], [at(.49), ground - 42], [at(.39), ground - 27], [at(.17), ground - 27]]);
    rect(g, '#B85B53', at(.2), ground - 58, width * .17, 16);
    rect(g, INK, at(.74), ground - 93, 4, 64);
    rect(g, INK, at(.63), ground - 93, width * .22, 4);
    rect(g, '#D2AC61', at(.65), ground - 89, 2, 34);
  } else if (kind === 'rail') {
    for (const height of [14, 9]) rect(g, INK, x, ground - height, width, 2);
    const span = Math.max(1, width - 80);
    const train = x + (clock * 36) % span;
    rect(g, '#E7E2CF', train, ground - 37, 72, 24);
    rect(g, '#962D42', train, ground - 19, 72, 6);
    for (let window = 8; window < 65; window += 17) rect(g, INK, train + window, ground - 33, 12, 7);
  } else if (kind === 'ruins') {
    polygon(g, '#A1AC82', [[x, ground], [at(.24), ground - 49], [at(.68), ground - 57], [x + width, ground]]);
    for (const position of [.28, .43, .58, .73]) {
      const column = at(position);
      rect(g, '#EFE3C4', column, ground - 71, 13, 57);
      rect(g, '#DDD3B6', column - 4, ground - 76, 21, 6);
    }
  } else if (kind === 'hill' || kind === 'tower' || kind === 'slope') {
    polygon(g, kind === 'hill' ? '#8D997E' : '#A6A386',
      [[x, ground], [at(.38), ground - 80], [at(.62), ground - 71], [x + width, ground]]);
    if (kind === 'tower') {
      house(g, at(.45), ground - 62, 31, 39, '#B57257', '#734B45', '#E7DAC7');
      polygon(g, '#6A4245', [[at(.45) - 5, ground - 100], [at(.45) + 15, ground - 121], [at(.45) + 36, ground - 100]]);
    } else {
      house(g, at(.22), ground - 29, 58, 37, '#F3EDDC', '#497B9A', '#315F83');
      house(g, at(.53), ground - 47, 52, 32, '#F3EDDC', '#497B9A', '#315F83');
    }
  } else if (kind === 'coast' || kind === 'quay') {
    for (const percentage of [.17, .47, .78]) tree(g, at(percentage), ground - 8);
    rect(g, '#E6D2BF', x, ground - 15, width, 5);
  } else if (kind === 'bridge') {
    rect(g, '#53616C', x, ground - 36, width, 7);
    for (const position of [.14, .5, .86]) rect(g, '#53616C', at(position), ground - 77, 5, 62);
    polygon(g, '#C6D2D7', [[x, ground - 35], [at(.5), ground - 71], [x + width, ground - 35], [at(.5), ground - 61]]);
  } else if (kind === 'pines' || kind === 'park') {
    for (const position of [.10, .33, .59, .81]) tree(g, at(position), ground - 3, kind === 'pines');
    if (kind === 'pines') {
      polygon(g, '#B2B493', [[x, ground - 50], [at(.22), ground - 69], [at(.53), ground - 57], [at(.79), ground - 75], [x + width, ground - 57], [x + width, ground - 39], [x, ground - 39]]);
      polygon(g, '#DFC893', [[x, ground], [at(.28), ground - 19], [at(.56), ground - 8], [x + width, ground]]);
      for (const position of [.19, .42, .73, .9]) tree(g, at(position), ground - 15, true);
    } else rect(g, TURQUOISE, at(.34), ground - 22, width * .35, 9);
  } else if (kind === 'blocks') {
    for (const [position, height] of [[.08, 65], [.36, 90], [.66, 76]]) {
      house(g, at(position), ground - 19, 54, height, '#A7ABAB', '#777D80', '#E3DAC2');
      for (let y = ground - height + 17; y < ground - 21; y += 11) rect(g, '#64737D', at(position) + 6, y, 40, 3);
    }
  } else if (kind === 'square') {
    house(g, at(.16), ground - 13, width * .52, 57, '#DBC8AC', '#807971', '#6B858D');
    rect(g, '#6E746A', at(.7), ground - 22, 12, 22);
    rect(g, '#48584E', at(.7) + 2, ground - 35, 9, 14);
  } else if (kind === 'industry' || kind === 'studio' || kind === 'club') {
    const facade = kind === 'industry' ? '#AC694D' : kind === 'studio' ? '#A9AC9A' : '#8C6772';
    house(g, at(.13), ground - 4, width * .65, 54, facade, '#635655', '#D0C5AD');
    if (kind === 'industry') rect(g, '#855441', at(.73), ground - 85, 13, 81);
    else rect(g, kind === 'club' ? '#D58EAE' : '#9487AA', at(.33), ground - 21, 50, 6);
  } else {
    rect(g, '#AAA183', x, ground - 12, width, 12);
    house(g, at(.31), ground - 4, 66, 38, '#D7BA8D', '#98584F', '#43565A');
  }
}
