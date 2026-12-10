import { cleanName } from './names.js';
import { createActor } from './sprites.js';

const style = document.createElement('style');
style.textContent = `
.cast-select { display: grid; gap: 12px; }
.cast-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.cast-card { text-align: left; background: #B7B9B3; color: #102416; border: 0; box-shadow: inset 2px 2px 0 #F4F1EA, inset -2px -2px 0 #454B47; padding: 8px; }
.cast-card[aria-pressed="true"], .cast-card:focus-visible, .cast-select button:focus-visible { outline: 2px solid #39FF14; outline-offset: 2px; }
.cast-card canvas { image-rendering: pixelated; background: #D0D2CC; display: block; }
.cast-name { font: 16px ui-monospace, monospace; margin: 6px 0 0; }
.cast-play { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; }
.cast-play[hidden] { display: none; }
.cast-play input { font: 16px ui-monospace, monospace; color: #102416; background: #F4F1EA; border: 2px solid #454B47; padding: 6px; max-width: 100%; }
`;
let styled = false;

export function mountCharacterSelect(parent, options) {
  if (!styled) {
    document.head.append(style);
    styled = true;
  }
  let selectedIndex = Math.max(0, options.cast.findIndex((person) => person.id === options.continueId));
  const actors = options.cast.map((person) => createActor(person.id));
  const root = document.createElement('div');
  root.className = 'cast-select';
  const intro = document.createElement('p');
  intro.textContent = 'Meet both of them. The story underneath is the same. A display name stays on this save and does not change who they are.';
  const grid = document.createElement('div');
  grid.className = 'cast-grid';
  root.append(intro, grid);

  const plays = [];
  const cards = [];
  options.cast.forEach((person, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'cast-card';
    card.setAttribute('aria-pressed', 'false');
    card.dataset.characterId = person.id;
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 120;
    canvas.setAttribute('aria-hidden', 'true');
    const name = document.createElement('p');
    name.className = 'cast-name';
    name.textContent = person.name;
    const title = document.createElement('p');
    title.textContent = person.title + '. ' + person.toolLabel + '.';
    const copy = document.createElement('p');
    copy.textContent = person.intro;
    const traits = document.createElement('p');
    traits.textContent = person.traits.join(' · ');
    const bio = document.createElement('p');
    bio.textContent = person.bio;
    card.append(canvas, name, title, copy, traits, bio);
    card.addEventListener('click', () => select(index, true));
    cards.push(card);
    grid.append(card);
    actors[index].canvas = canvas;

    const playRow = document.createElement('div');
    playRow.className = 'cast-play';
    playRow.hidden = true;
    const field = document.createElement('input');
    field.type = 'text';
    field.maxLength = 20;
    field.value = (options.names && options.names[person.id]) || person.name;
    field.setAttribute('aria-label', 'Display name for ' + person.name);
    field.addEventListener('input', () => {
      field.value = Array.from(field.value.normalize('NFC')).slice(0, 20).join('');
    });
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Use default name';
    reset.addEventListener('click', () => { field.value = person.name; });
    const play = document.createElement('button');
    play.type = 'button';
    play.textContent = 'Play as ' + person.name;
    play.disabled = true;
    play.addEventListener('click', () => {
      options.onPlay({ id: person.id, displayName: cleanName(field.value, person.name) });
    });
    playRow.append(field, reset, play);
    root.append(playRow);
    plays.push({ id: person.id, row: playRow, play, field, reset });
  });

  function select(index, focusPlay = false) {
    selectedIndex = (index + options.cast.length) % options.cast.length;
    cards.forEach((card, i) => {
      card.setAttribute('aria-pressed', String(i === selectedIndex));
      card.tabIndex = i === selectedIndex ? 0 : -1;
    });
    plays.forEach((item, i) => {
      item.row.hidden = i !== selectedIndex;
      item.play.disabled = false;
    });
    if (focusPlay) plays[selectedIndex].play.focus();
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target && event.target.tagName === 'INPUT') return;
    if (!cards.includes(event.target)) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault(); event.stopPropagation();
      select(selectedIndex + 1); cards[selectedIndex].focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault(); event.stopPropagation();
      select(selectedIndex - 1); cards[selectedIndex].focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); event.stopPropagation();
      select(selectedIndex, true);
    }
  }
  root.addEventListener('keydown', onKey);
  select(selectedIndex);
  if (options.continueId) {
    const again = document.createElement('button');
    again.type = 'button';
    again.textContent = 'Continue as ' + (options.continueLabel || options.continueId);
    again.addEventListener('click', () => options.onContinue());
    root.append(again);
  }

  root.addEventListener('keydown', (event) => {
    if (event.target && event.target.tagName === 'INPUT') return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...root.querySelectorAll('button, input')].filter((el) => !el.disabled && el.offsetParent !== null);
    const index = items.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    items[(index + step + items.length) % items.length].focus();
  });

  parent.append(root);
  let last = performance.now();
  let raf = 0;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    actors.forEach((actor, index) => {
      actor.set(index === 0 ? 'idle' : 'walk');
      actor.step(dt);
      const g = actor.canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#D0D2CC';
      g.fillRect(0, 0, actor.canvas.width, actor.canvas.height);
      actor.draw(g, 16, 8, 4);
      g.strokeStyle = '#39FF14';
      g.strokeRect(12, 4, 72, 108);
    });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const first = cards[selectedIndex];
  if (first) first.focus();
  return () => { cancelAnimationFrame(raf); root.removeEventListener('keydown', onKey); };
}
