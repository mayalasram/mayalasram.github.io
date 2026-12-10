import { direction } from './controls.js';
import { GSB } from '../shared/audio/gsb01/config.js';
import { createStartup } from '../shared/audio/gsb01/startup-audio.js';

const FIGURES = ['4 8 1 0 1', '09 12 15 22', '05 25 15 21', '01 14 01 19'];

function button(label, className) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.textContent = label;
  return el;
}

function pixelText(text, color) {
  const canvas = document.createElement('canvas');
  const probe = canvas.getContext('2d');
  probe.font = '16px ui-monospace, monospace';
  const width = Math.ceil(probe.measureText(text).width) + 8;
  canvas.width = width;
  canvas.height = 22;
  const g = canvas.getContext('2d');
  g.font = '16px ui-monospace, monospace';
  g.fillStyle = color;
  g.fillText(text, 4, 16);
  canvas.className = 'gsb-pixel';
  canvas.style.width = '100%';
  canvas.style.maxWidth = `${Math.min(width * 2, 520)}px`;
  canvas.style.height = 'auto';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', text);
  return canvas;
}

export function mountBoot(root, options) {
  const reduced = Boolean(options.reduced)
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.body.classList.contains('reduced');
  const player = createStartup(options.file || GSB.file);
  let timers = [];
  let disposed = false;
  let phase = 'SOUND_SELECTION';
  let sound = false;
  let engineReady = false;
  let audioReady = false;

  root.replaceChildren();
  root.hidden = false;
  root.classList.add('gsb-boot');
  setPhase('SOUND_SELECTION');

  const kicker = document.createElement('p');
  kicker.className = 'gsb';
  kicker.append(document.createTextNode('GSB-01 '), Object.assign(document.createElement('span'), { textContent: '48101' }));

  const choice = document.createElement('div');
  choice.className = 'gsb-choice';
  const soundOn = button('SOUND ON', 'gsb-choice-button');
  const soundOff = button('SOUND OFF', 'gsb-choice-button');
  const skip = button('Skip', 'gsb-choice-button');
  choice.append(soundOn, soundOff, skip);

  const film = document.createElement('div');
  film.className = 'gsb-film';
  film.hidden = true;
  const heart = document.createElement('span');
  heart.className = 'pixel-heart gsb-heart';
  heart.setAttribute('aria-hidden', 'true');
  const welcome = pixelText("WELCOME TO GIRVINIA'S ARCADES", '#39FF14');
  welcome.classList.add('gsb-line', 'gsb-welcome');
  const figures = document.createElement('p');
  figures.className = 'gsb-figures';
  figures.setAttribute('aria-hidden', 'true');
  const rain = document.createElement('p');
  rain.className = 'gsb-rain';
  rain.setAttribute('aria-hidden', 'true');
  rain.textContent = '4 8 1 0 1   9 12 15 22 5 25';
  const title = pixelText(options.title, '#D0D2CC');
  title.classList.add('gsb-line', 'gsb-title');
  const credit = document.createElement('p');
  credit.className = 'gsb-line gsb-credit';
  credit.textContent = 'Created and developed by Girvinia_Floow';
  const live = document.createElement('p');
  live.className = 'gsb-live';
  live.setAttribute('aria-live', 'polite');
  const fault = document.createElement('p');
  fault.className = 'gsb-fault';
  const play = button('Play', 'gsb-play');
  play.hidden = true;
  play.disabled = true;
  const filmSkip = button('Skip', 'gsb-choice-button');
  film.append(heart, welcome, rain, figures, title, credit, fault, play, filmSkip, live);
  root.append(kicker, choice, film);

  function setPhase(next) {
    phase = next;
    root.dataset.phase = next;
  }

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      if (!disposed) fn();
    }, reduced ? 0 : ms);
    timers.push(id);
  }

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function show(el) {
    el.classList.add('is-on');
  }

  function showPlay() {
    setPhase('PLAY_MENU');
    show(welcome);
    show(title);
    show(credit);
    figures.textContent = FIGURES[0];
    figures.classList.add('is-on');
    play.hidden = false;
    play.disabled = !engineReady;
    play.classList.add('is-on');
    live.textContent = engineReady ? 'Play' : 'The engine is not ready.';
    play.focus();
  }

  let ticker = 0;

  function beginFilm(skipWait) {
    choice.hidden = true;
    film.hidden = false;
    setPhase('WELCOME_ANIMATION');
    if (!reduced) heart.classList.add('is-live');
    if (engineReady) heart.classList.add('is-ready');
    show(welcome);
    live.textContent = "Welcome to Girvinia's Arcades";
    if (sound && audioReady && engineReady) {
      player.start().catch(() => {
        audioReady = false;
        root.dataset.audio = 'failed';
        fault.textContent = 'The signature did not load.';
      });
    }
    if (!reduced) {
      let step = 0;
      ticker = window.setInterval(() => {
        step += 1;
        figures.textContent = FIGURES[step % FIGURES.length];
        figures.classList.add('is-on');
      }, 360);
    } else {
      figures.textContent = FIGURES[0];
      figures.classList.add('is-on');
    }
    const revealTitle = () => {
      setPhase('WORLD_TITLE_ANIMATION');
      show(title);
      show(credit);
      live.textContent = `${options.title}. Created and developed by Girvinia_Floow`;
    };
    if (skipWait) {
      revealTitle();
      showPlay();
      return;
    }
    later(revealTitle, 1400);
    later(showPlay, 2600);
  }

  async function choose(nextSound, skipWait) {
    if (phase !== 'SOUND_SELECTION') return;
    sound = nextSound;
    setPhase('ENGINE_INITIALIZATION');
    soundOn.disabled = true;
    soundOff.disabled = true;
    root.dataset.audio = sound ? 'loading' : 'off';
    const armed = sound ? player.arm() : Promise.resolve();
    let gameOk = false;
    try {
      gameOk = await options.validate();
    } catch {
      gameOk = false;
    }
    if (sound) {
      try {
        await armed;
        await player.load();
        audioReady = true;
        root.dataset.audio = 'ready';
      } catch {
        audioReady = false;
        root.dataset.audio = 'failed';
        fault.textContent = 'The signature did not load.';
      }
    }
    engineReady = Boolean(gameOk);
    root.dataset.ready = engineReady ? 'true' : 'false';
    if (!engineReady) fault.textContent = 'The engine is not ready.';
    if (disposed) return;
    beginFilm(skipWait || reduced);
  }

  soundOn.addEventListener('click', () => { choose(true, false); });
  soundOff.addEventListener('click', () => { choose(false, false); });
  // Skip only skips the intro animation; it must not silently disable game audio.
  skip.addEventListener('click', () => { choose(true, true); });
  filmSkip.addEventListener('click', () => {
    if (phase === 'WELCOME_ANIMATION' || phase === 'WORLD_TITLE_ANIMATION') {
      clearTimers();
      showPlay();
    }
  });
  play.addEventListener('click', () => {
    if (play.disabled || phase === 'GAME_START') return;
    setPhase('GAME_START');
    clearTimers();
    window.clearInterval(ticker);
    const audioContext = sound ? player.context() : null;
    const startupDone = player.fadeOut(GSB.fadeMs, { keepContext: Boolean(audioContext) });
    dispose();
    options.onPlay({ sound, audioContext, startupDone });
  });

  function onKey(event) {
    if (disposed || !root.isConnected || root.hidden) return;
    const step = direction(event.key);
    if (step) {
      const list = [...root.querySelectorAll('button')].filter((el) => !el.disabled && !el.hidden && el.offsetParent);
      if (!list.length) return;
      event.preventDefault();
      event.stopPropagation();
      const index = Math.max(0, list.indexOf(document.activeElement));
      const delta = step[0] > 0 || step[1] > 0 ? 1 : -1;
      list[(index + delta + list.length) % list.length].focus();
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const current = document.activeElement;
    if (current && root.contains(current) && current.tagName === 'BUTTON' && !current.disabled) {
      event.preventDefault();
      event.stopPropagation();
      current.click();
    }
  }

  window.addEventListener('keydown', onKey, true);
  window.setTimeout(() => soundOn.focus(), 0);

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimers();
    window.clearInterval(ticker);
    window.removeEventListener('keydown', onKey, true);
    root.hidden = true;
  }

  return dispose;
}
