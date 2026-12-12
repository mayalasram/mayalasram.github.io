import {landscape} from '../shared/render/landscape.js';
import { resumeInGesture } from '../shared/audio/resume.js';
import { direction } from './controls.js';
import { GSB } from '../shared/audio/gsb01/config.js';
import { createStartup } from '../shared/audio/gsb01/startup-audio.js?v=flow1';

function button(label, className) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.textContent = label;
  return el;
}

function text(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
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

  root.replaceChildren();
  root.hidden = false;
  root.classList.add('gsb-boot', 'welcome');
  setPhase('SOUND_SELECTION');

  const card = document.createElement('div');
  card.className = 'gsb-card';
  if (options.accent) card.style.setProperty('--welcome-accent', options.accent);

  const heart = document.createElement('span');
  heart.className = 'pixel-heart gsb-heart';
  heart.setAttribute('aria-hidden', 'true');
  const wordmark = document.createElement('div');
  wordmark.className = 'gsb-wordmark';
  const welcome = text('p', 'gsb-welcome', 'Welcome to');
  const brand = text('p', 'gsb-brand', 'Girvinia’s Arcades');
  wordmark.append(welcome, brand);
  const title = text('h1', 'gsb-title', options.title);
  const credit = text('p', 'gsb-credit', 'Created and developed by Girvinia_Floow');

  const choice = document.createElement('div');
  choice.className = 'gsb-choice';
  const soundPrompt = text('p', 'gsb-prompt', 'Choose your sound');
  soundPrompt.setAttribute('role', 'status');
  const soundOn = button('SOUND ON', 'gsb-choice-button');
  const soundOff = button('SOUND OFF', 'gsb-choice-button');
  choice.append(soundPrompt, soundOn, soundOff);

  const film = document.createElement('div');
  film.className = 'gsb-film';
  film.hidden = true;
  const fault = text('p', 'gsb-fault', '');
  fault.hidden = true;
  fault.setAttribute('role', 'status');
  const play = button('Play', 'gsb-play');
  play.hidden = true;
  play.disabled = true;
  const filmSkip = button('Skip', 'gsb-skip');
  film.append(fault, play, filmSkip);
  const city=document.body.dataset.world;
  if(city){
    const view=document.createElement('canvas');
    view.width=256;view.height=115;view.className='city-view';
    view.setAttribute('aria-hidden','true');
    const art=landscape(view.getContext('2d'));
    if(city==='tunis')art.coast();else art.concrete();
    card.append(view);
  }
  card.append(heart, wordmark, title, choice, film, credit);
  root.append(card);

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

  function showPlay() {
    setPhase('PLAY_MENU');
    filmSkip.hidden = true;
    play.hidden = false;
    play.disabled = !engineReady;
    if (engineReady) play.focus({ preventScroll: true });
  }

  function beginFilm(skipWait) {
    choice.hidden = true;
    film.hidden = false;
    setPhase('WELCOME_ANIMATION');
    if (!reduced) heart.classList.add('is-live');
    if (skipWait || !engineReady) {
      showPlay();
      return;
    }
    filmSkip.focus({ preventScroll: true });
    later(showPlay, 950);
  }

  async function choose(nextSound, skipWait) {
    if (phase !== 'SOUND_SELECTION') return;
    sound = nextSound;
    setPhase('ENGINE_INITIALIZATION');
    soundOn.disabled = true;
    soundOff.disabled = true;
    root.dataset.audio = sound ? 'loading' : 'off';
    soundPrompt.textContent = 'Loading game…';
    if (sound) {
      player.arm().then((ready) => {
        if (!ready || disposed) return;
        return player.start().then(() => {
          if (!disposed) root.dataset.audio = 'ready';
        });
      }).catch(() => {
        if (!disposed) root.dataset.audio = 'failed';
      });
    }
    let gameOk = false;
    try {
      gameOk = await options.validate();
    } catch {
      gameOk = false;
    }
    engineReady = Boolean(gameOk);
    root.dataset.ready = engineReady ? 'true' : 'false';
    if (!engineReady) {
      fault.textContent = 'The game could not load. Reload the page to try again.';
      fault.hidden = false;
    }
    if (disposed) return;
    beginFilm(skipWait || reduced);
  }

  soundOn.addEventListener('click', () => { choose(true, false); });
  soundOff.addEventListener('click', () => { choose(false, false); });
  filmSkip.addEventListener('click', () => {
    if (phase === 'WELCOME_ANIMATION') {
      clearTimers();
      showPlay();
    }
  });
  play.addEventListener('click', () => {
    if (play.disabled || phase === 'GAME_START') return;
    setPhase('GAME_START');
    clearTimers();
    const audioContext = sound ? player.context() : null;
    if (audioContext) resumeInGesture(audioContext);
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
    window.removeEventListener('keydown', onKey, true);
    root.hidden = true;
  }

  return dispose;
}
