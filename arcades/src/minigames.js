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
    opts.panel.replaceChildren(paragraph('The order is in the journal, not on this counter.'), ...choices, button('Leave', () => finish(false)));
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
    const levels = chain ? chain.levels() : [0.2, 0.2, 0.2];
    levels.forEach((level, index) => {
      const x = 70 + index * 140;
      g.fillStyle = '#39FF14';
      g.fillRect(x, 70 - level * 60, 36, level * 60);
      g.fillStyle = '#C6BA9E';
      g.fillRect(x - 8, 70 - ((target[index] + 12) / 24) * 60, 52, 3);
      g.fillStyle = '#F2F2EE';
      g.font = '12px monospace';
      g.fillText(names[index], x, 84);
    });
    raf = requestAnimationFrame(paint);
  };
  if (chain) chain.set(values);
  paint();
  opts.say('Match each bar to its gold mark. Listen, then move the sliders. The numbers are not written down.');
  opts.panel.replaceChildren(
    paragraph('Three quiet tones pass through a low shelf, a mid peak, and a high shelf. The gold marks are the target.'),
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
  const blocks = [{ x: 140, w: 14, h: 16 }, { x: 360, w: 14, h: 16 }];
  let x = 28;
  let y = 200;
  let vy = 0;
  let ground = true;
  let hp = opts.state.hearts;
  let inv = 0;
  let checkpoint = 28;
  let mote = 430;
  let raf = 0;
  let last = 0;
  let over = false;
  const finish = (won) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    opts.done(won, hp);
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
    const intent = opts.input.intent();
    x = Math.max(12, Math.min(468, x + intent.x * 120 * dt));
    if (ground && opts.input.take('jump')) {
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
    if (x > 230 && x < 268 && y >= 198) {
      x = checkpoint;
      y = 200;
      vy = 0;
      ground = true;
      hurt();
    }
    if (x > 290) checkpoint = 290;
    for (const block of blocks) {
      const top = 214 - block.h;
      if (x + 8 > block.x && x - 8 < block.x + block.w && y > top && y < 220) hurt();
    }
    mote -= 36 * dt;
    if (mote < -10) mote = 460;
    g.fillStyle = '#9BA19A';
    g.fillRect(0, 0, 480, 256);
    g.fillStyle = '#626862';
    g.fillRect(0, 214, 480, 42);
    g.fillStyle = '#454B47';
    g.fillRect(210, 214, 38, 42);
    g.fillStyle = '#777D77';
    for (const block of blocks) g.fillRect(block.x, 214 - block.h, block.w, block.h);
    g.fillStyle = '#C6BA9E';
    g.fillRect(mote, 184, 8, 8);
    g.fillStyle = opts.state.character === 'vuk' ? '#778D9E' : '#7EBB89';
    g.fillRect(x - 7, y - 22, 14, 24);
    g.fillStyle = '#F2F2EE';
    g.font = '12px monospace';
    g.fillText(`Challenge hearts ${hp}/${opts.state.maxHearts}`, 12, 18);
    if (!over && x >= 455 && hp > 0) finish(true);
    if (!over) raf = requestAnimationFrame(frame);
  };
  opts.say('Reach the right edge. Jump the gap and the blocks. Leaving keeps your story hearts.');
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
