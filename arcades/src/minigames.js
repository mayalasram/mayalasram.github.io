import {gfLabel} from '../../shared/locale/lang.mjs';
import {vignette} from '../../shared/render/vignettes.js';
import {landscape} from '../../shared/render/landscape.js';
import { arcadeSurface, stipple } from '../../shared/render/arcade-texture.js';
import { qty, take } from './save.js';

function button(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function paragraph(text) {
  const el = document.createElement('p');
  el.textContent = text;
  return el;
}

export function openShopping(opts) {
  const order = ['bread', 'cherries', 'flower'];
  const labels = { bread: 'Bread', cherries: 'Cherries', flower: 'Flower', candle: 'Candle' };
  const missing = order.filter((id) => qty(opts.state, id) < 1);
  opts.panel.replaceChildren();
  if (missing.length) {
    opts.panel.append(
      paragraph(`The kiosk is closed until the basket holds ${missing.map((id) => labels[id]).join(', ')}.`),
      button('Back', () => opts.done(false))
    );
    return () => {};
  }
  let round = 0;
  let pick = () => {};
  const onKey = (event) => {
    const index = ['1', '2', '3', '4'].indexOf(event.key);
    if (index >= 0) pick(index);
  };
  window.addEventListener('keydown', onKey);
  const finish = (won) => {
    window.removeEventListener('keydown', onKey);
    opts.done(won);
  };
  const ask = () => {
    if (round >= order.length) {
      finish(true);
      return;
    }
    const correct = order[round];
    opts.say(`Round ${round + 1} of 3. Which item did Baka Zora ask for next? Keys 1 to 4 match the buttons.`);
    const choices = ['bread', 'cherries', 'flower', 'candle'].map((id) => button(labels[id], () => {
      if (id === correct) {
        opts.audio.blip();
        round += 1;
        ask();
        return;
      }
      if (opts.state.luck > 0) {
        opts.state.luck -= 1;
        opts.say('Luck spent. That wrong answer does not cost a heart.');
      } else {
        opts.state.hearts = Math.max(0, opts.state.hearts - 1);
        opts.say(opts.state.hearts === 0
          ? 'No hearts left. They are restored for another try. The story list is unchanged.'
          : 'Wrong item. One heart lost. The journal still has the list.');
        if (opts.state.hearts === 0) opts.state.hearts = opts.state.maxHearts;
      }
      opts.persist();
      opts.hud();
    }));
    pick = (index) => choices[index].click();
    opts.panel.replaceChildren(vignette('kiosk'),paragraph('The order is in the journal, not on this counter.'), ...choices, button('Leave', () => finish(false)));
  };
  ask();
  return () => window.removeEventListener('keydown', onKey);
}

export function openFrequency(opts) {
  const target = [-6, -6, 6];
  const names = ['Bass', 'Mid', 'Treble'];
  const chain = opts.audio.eqChain();
  const values = [0, 0, 0];
  const meter = document.createElement('canvas');
  meter.width = 480;
  meter.height = 90;
  const sliders = names.map((name, index) => {
    const wrap = document.createElement('label');
    wrap.textContent = `${name} ${values[index]} dB`;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '-12';
    input.max = '12';
    input.step = '1';
    input.value = '0';
    input.addEventListener('input', () => {
      values[index] = Number(input.value);
      wrap.firstChild.textContent = `${name} ${values[index]} dB`;
      if (chain) chain.set(values);
    });
    wrap.append(input);
    return wrap;
  });
  const stop = () => { if (chain) chain.stop(); cancelAnimationFrame(raf); };
  let raf = 0;
  const paint = () => {
    const g = meter.getContext('2d');
    g.fillStyle = '#454B47';
    g.fillRect(0, 0, 480, 90);
    values.forEach((value, index) => {
      const level = (value + 12) / 24;
      const x = 70 + index * 140;
      g.fillStyle = '#39FF14';
      g.fillRect(x, 70 - level * 60, 36, level * 60);
      g.fillStyle = '#C6BA9E';
      g.fillRect(x - 8, 70 - ((target[index] + 12) / 24) * 60, 52, 3);
      g.fillStyle = '#F2F2EE';
      g.font = '12px monospace';
      gfLabel(g, names[index], x, 84);
    });
    raf = requestAnimationFrame(paint);
  };
  if (chain) chain.set(values);
  paint();
  opts.say('Match each slider bar to its gold mark, then check the mix.');
  opts.panel.replaceChildren(
    vignette('belgrade-mix'),paragraph('Use the sliders to line up the green bars with the gold marks. With sound on, you can also hear the mix.'),
    meter,
    ...sliders,
    button('Check the mix', () => {
      if (values.every((value, index) => value === target[index])) {
        stop();
        opts.done(true);
      } else opts.say('Not there yet. Line the bars up with the gold marks.');
    }),
    button('Leave the booth', () => { stop(); opts.done(false); })
  );
  return stop;
}

export function openEscape(opts) {
  const canvas = opts.canvas;
  const g = canvas.getContext('2d');
  const blocks = [{ x: 140, w: 14, h: 16 }, { x: 360, w: 14, h: 16 }, { x: 402, w: 11, h: 20 }];
  const gap = { from: 230, to: 268 };
  const bolts = [[148, 144], [250, 141], [366, 144]];
  const collected = new Set();
  const sets = ['#9BA19A', '#7C9296', '#8A7C91'].map((sky, index) => arcadeSurface(480, 256, (surface) => {
    surface.fillStyle = sky;
    surface.fillRect(0, 0, 480, 256);
    const art=landscape(surface,index+34);
    art.sky(480,150,['#272840',sky,'#ffba8f']);
    art.disc(325-index*73,52,24,'#ffdaa2');
    art.skyline(480,132,47,'#5b5066','#493e57','#ffbd8e');
    art.cable(0,20,240,44,23);art.cable(240,44,480,7,19);
    for (let bx = -16; bx < 480; bx += 48) {
      const roof = 57 + (bx % 5 + 5) * 7;
      surface.fillStyle = index === 2 ? '#5D5267' : '#576B70';
      surface.fillRect(bx + 5, roof, 39, 214 - roof);
      surface.fillStyle='#dfad91';surface.fillRect(bx+5,roof,39,2);
      surface.fillStyle='#383449';surface.fillRect(bx+5,roof+2,4,212-roof);
      surface.fillStyle = '#ffcb90';
      for (let by = roof + 12; by < 190; by += 17) {
        surface.fillRect(bx + 14, by, 8, 3);
        surface.fillRect(bx + 29, by, 6, 3);
      }
    }
    surface.fillStyle = '#626862';
    surface.fillRect(0, 214, 480, 42);
    stipple(surface, 0, 214, 480, 42, '#C2B9A56B', 9);
    for (let x = 4; x < 480; x += 24) {
      surface.fillStyle = '#858D80';
      surface.fillRect(x, 225, 14, 1);
    }
  }));
  let x = 28;
  let y = 200;
  let vy = 0;
  let ground = true;
  let hp = opts.state.hearts;
  let inv = 0;
  let checkpoint = 28;
  let elapsed = 0;
  let jumpBuffer = 0;
  let raf = 0;
  let last = 0;
  let over = false;
  const finish = (won) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    opts.done(won, hp, collected.size);
  };
  const hurt = () => {
    if (inv > 0) return;
    if (hp <= 1 && opts.state.luck > 0) {
      opts.state.luck -= 1;
      inv = 2;
      opts.say('Luck spent. The hit does not land.');
      opts.persist();
      return;
    }
    hp -= 1;
    inv = 1;
    opts.audio.tone('sfx', { type: 'square', freq: 110, dur: 0.08, gain: 0.03 });
    if (hp <= 0) finish(false);
  };
  const frame = (now) => {
    if (document.body.dataset.paused === 'yes') {
      last = now;
      if (!over) raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.04, (now - last) / 1000 || 0);
    last = now;
    inv = Math.max(0, inv - dt);
    elapsed += dt;
    jumpBuffer = opts.input.take('jump') ? 0.12 : Math.max(0, jumpBuffer - dt);
    const intent = opts.input.intent();
    x = Math.max(12, Math.min(468, x + intent.x * 120 * dt));
    if (ground && jumpBuffer > 0) {
      jumpBuffer = 0;
      vy = -320;
      ground = false;
    }
    opts.input.take('interact');
    opts.input.take('tool');
    vy += 900 * dt;
    y += vy * dt;
    if (y >= 200) {
      y = 200;
      vy = 0;
      ground = true;
    }
    if (x > gap.from && x < gap.to && y >= 198) {
      x = checkpoint;
      y = 200;
      vy = 0;
      ground = true;
      hurt();
    }
    if (x > 290 && checkpoint === 28) {
      checkpoint = 290;
      opts.say('Checkpoint reached. Two barriers to the exit.');
    }
    for (const block of blocks) {
      const top = 214 - block.h;
      if (x + 8 > block.x && x - 8 < block.x + block.w && y > top && y < 220) hurt();
    }
    const sector = x < gap.from ? 0 : x < 290 ? 1 : 2;
    g.drawImage(sets[sector], 0, 0);
    for (const [index, [bx, by]] of bolts.entries()) {
      if (collected.has(index)) continue;
      if (Math.abs(bx - x) < 13 && Math.abs(by - (y - 12)) < 22) {
        collected.add(index);
        opts.audio.chime();
        continue;
      }
      g.fillStyle = '#EBC46C';
      g.fillRect(bx - 3, by - 4, 6, 8);
      g.fillStyle = '#FFF1B8';
      g.fillRect(bx - 1, by - 5, 2, 10);
    }
    g.fillStyle = '#25292B';
    g.fillRect(gap.from, 214, gap.to - gap.from, 42);
    g.fillStyle = '#F0BA7E';
    g.fillRect(gap.from - 4, 210, 4, 4);
    g.fillRect(gap.to, 210, 4, 4);
    for (const block of blocks) {
      const top = 214 - block.h;
      g.fillStyle = '#444E50';
      g.fillRect(block.x, top, block.w, block.h);
      g.fillStyle = '#D5B16F';
      for (let offset = 0; offset < block.w; offset += 5) g.fillRect(block.x + offset, top, 2, 3);
    }
    g.fillStyle = checkpoint === 290 ? '#39FF14' : '#CDD0C7';
    g.fillRect(288, 157, 4, 42);
    g.fillRect(292, 157, 17, 11);
    g.fillStyle = '#253932';
    g.fillRect(450, 147, 30, 23);
    g.fillStyle = '#F8E2A1';
    g.font = '10px monospace';
    gfLabel(g, 'EXIT', 453, 162);
    g.fillStyle = opts.state.character === 'vuk' ? '#778D9E' : '#7EBB89';
    g.fillRect(x - 7, y - 22, 14, 24);
    g.fillStyle = '#F2F2EE';
    g.font = '12px monospace';
    gfLabel(g, `Challenge hearts ${hp}/${opts.state.maxHearts} · ${elapsed.toFixed(1)}s · Bolts ${collected.size}/3`, 12, 18);
    if (!over && x >= 455 && hp > 0) finish(true);
    if (!over) raf = requestAnimationFrame(frame);
  };
  opts.say('Reach the exit. Jump the gap and the blocks. Grab the three brass bolts for a bonus result.');
  const controls = [button('Leave', () => finish(false))];
  if (qty(opts.state, 'potion') > 0) {
    controls.unshift(button('Use potion', () => {
      if (hp >= opts.state.maxHearts) {
        opts.say('Challenge hearts are already full.');
        return;
      }
      if (take(opts.state, 'potion')) {
        hp += 1;
        opts.persist();
      }
    }));
  }
  opts.panel.replaceChildren(...controls);
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
