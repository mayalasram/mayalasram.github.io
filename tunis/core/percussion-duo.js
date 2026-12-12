import {gfLabel} from '../../shared/locale/lang.mjs';
import { createActor } from '../../shared/characters/sprites.js';
import { openQuestDialog } from '../../shared/encounters/quest-dialog.js';

export function drawInstrument(g, kind, x, y, scale = 1, hit = false) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  if (kind === 'darbuka') {
    g.fillStyle = '#8D6550';
    g.fillRect(2, 3, 10, 3);
    g.fillRect(5, 6, 4, 6);
    g.fillRect(3, 12, 8, 3);
    g.fillStyle = hit ? '#FFCB83' : '#EFE1BD';
    g.fillRect(1, 1, 12, 3);
    g.fillStyle = '#D49261';
    g.fillRect(5, 6, 2, 6);
  } else {
    g.fillStyle = '#A44754';
    g.fillRect(0, 3, 14, 8);
    g.fillStyle = hit ? '#FFE9A0' : '#EEF0E4';
    g.fillRect(0, 1, 14, 3);
    g.fillRect(0, 10, 14, 2);
    g.fillStyle = '#777D77';
    g.fillRect(3, 4, 1, 6);
    g.fillRect(10, 4, 1, 6);
  }
  g.restore();
}

const NOTES = [392, 0, 466, 0, 523, 466, 392, 0, 349, 0, 392, 466, 392, 0, 0, 0];
const BEAT = 0.208;
const STEPS = 48;

function percussionSound(audio) {
  const output = audio.output('sfx');
  if (!output) return null;
  audio.prime();
  const { ctx, destination } = output;
  const mix = ctx.createGain();
  mix.gain.value = 0.68;
  mix.connect(destination);
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.12), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

  function note(source, volume, duration, when, filter) {
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.001, when);
    envelope.gain.linearRampToValueAtTime(volume, when + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.001, when + duration);
    source.connect(filter || envelope);
    filter?.connect(envelope);
    envelope.connect(mix);
    source.start(when);
    source.stop(when + duration + 0.01);
    source.onended = () => {
      source.disconnect();
      filter?.disconnect();
      envelope.disconnect();
    };
  }

  return {
    beat(index) {
      const time = ctx.currentTime;
      if (index % 4 !== 3) {
        const drum = ctx.createOscillator();
        drum.frequency.setValueAtTime(index % 4 === 0 ? 164 : 230, time);
        drum.frequency.exponentialRampToValueAtTime(65, time + 0.08);
        note(drum, 0.18, 0.14, time);
      }
      if (index % 4 === 2 || index % 8 === 7) {
        const snare = ctx.createBufferSource();
        snare.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 950;
        note(snare, 0.13, 0.11, time, filter);
      }
      const pitch = NOTES[index % NOTES.length];
      if (pitch) {
        const brass = ctx.createOscillator();
        brass.type = 'sawtooth';
        brass.frequency.value = pitch;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1550;
        note(brass, 0.055, 0.18, time, filter);
      }
    },
    stop() { mix.disconnect(); }
  };
}

export function playGouletteDuo({ audio, audible, enableSound, onClose }) {
  const view = openQuestDialog({
    title: 'RAMBO & BORHEN — Petite Sicile',
    instructions: 'RAMBO on darbuka, BORHEN on snare, and a trumpet from the square.',
    color: '#FF69B4',
    onClose: finish
  });
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 150;
  canvas.setAttribute('aria-label', 'Rambo plays the darbuka and Borhen plays the snare in the square');
  view.board.append(canvas);
  view.status.textContent = audible ? 'Street performance' : 'Street performance · sound off';
  const g = canvas.getContext('2d');
  const rambo = createActor('npc:rambo');
  const borhen = createActor('npc:borhen');
  let sound = audible ? percussionSound(audio) : null;
  let frame = 0;
  let start;
  let previous = -1;
  let closed = false;
  const replay = view.button('Play again', () => {
    start = undefined;
    previous = -1;
    sound?.stop();
    sound = audible ? percussionSound(audio) : null;
    view.status.textContent = audible ? 'Street performance' : 'Street performance · sound off';
    replay.hidden = true;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  });
  replay.hidden = true;
  const unmute = view.button('Enable sound and replay', () => {
    enableSound();
    audible = true;
    unmute.hidden = true;
    replay.click();
  });
  unmute.hidden = audible || !enableSound;


  function onSound(event) {
    audible = event.detail.on;
    if (!audible) {
      sound?.stop();
      sound = null;
    } else if (previous < STEPS - 1 && !sound) {
      sound = percussionSound(audio);
    }
  }
  window.addEventListener('girvinia-sound', onSound);

  function finish() {
    if (closed) return;
    closed = true;
    window.removeEventListener('girvinia-sound', onSound);
    cancelAnimationFrame(frame);
    sound?.stop();
    view.dialog.remove();
    onClose();
  }

  function draw(now) {
    start ??= now;
    const seconds = (now - start) / 1000;
    const beat = Math.floor(seconds / BEAT);
    if (beat >= STEPS) {
      view.status.textContent = 'The square applauds.';
      replay.hidden = false;
      sound?.stop();
      sound = null;
      return;
    }
    if (beat !== previous) {
      sound?.beat(beat);
      previous = beat;
    }
    const accent = seconds % BEAT < 0.09;
    g.fillStyle = '#DBBEA6'; g.fillRect(0, 0, 320, 150);
    g.fillStyle = '#52718C'; g.fillRect(34, 21, 47, 60); g.fillRect(240, 21, 47, 60);
    g.fillStyle = '#777D77'; g.fillRect(0, 111, 320, 39);
    g.fillStyle = '#E6D4AC'; g.fillRect(58, 112, 199, 24);
    rambo.set(accent && beat % 4 !== 3 ? 'talk' : 'idle');
    borhen.set(accent && beat % 4 === 2 ? 'talk' : 'idle');
    rambo.step(0.016); borhen.step(0.016);
    rambo.draw(g, 78, 54, 3); borhen.draw(g, 183, 54, 3);
    drawInstrument(g, 'darbuka', 111, 87, 2, accent && beat % 4 !== 3);
    const snareHit = accent && (beat % 4 === 2 || beat % 8 === 7);
    drawInstrument(g, 'snare', 216, 90, 2, snareHit);
    g.strokeStyle = '#553725'; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(216, 84); g.lineTo(230, snareHit ? 92 : 75);
    g.moveTo(239, 84); g.lineTo(226, snareHit ? 92 : 78);
    g.stroke();
    g.fillStyle = '#102416'; g.font = '12px monospace';
    gfLabel(g, 'RAMBO', 86, 133); gfLabel(g, 'BORHEN', 191, 133);
    if (accent && NOTES[beat % NOTES.length]) {
      g.fillStyle = '#782B4E'; gfLabel(g, '♫', 154, 46);
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return { dispose: finish };
}
