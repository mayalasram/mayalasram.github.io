import {output as gfOutput} from '../../shared/audio/output.mjs';
import { resumeInGesture } from '../../shared/audio/resume.js';

const BUSES = ['music', 'ambience', 'sfx'];

/**
 * Three buses: music, ambience, sound effects.
 * District themes are synthesized on the music bus.
 * Coastal ambience is a decoded excerpt, faded and crossfaded in this graph.
 * Sound effects are short oscillators. They do not use the field recording.
 * One AudioContext per page. Master mute is a bus gain, so the same bed can return.
 */
export function createAudio(getMix) {
  let ctx = null;
  let buses = null;
  let bed = null;
  let request = 0;
  const cache = new Map();

  function buildBuses() {
    if (buses || !ctx) return;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(gfOutput(ctx));
    buses = {};
    for (const name of BUSES) {
      const gain = ctx.createGain();
      gain.connect(master);
      buses[name] = gain;
    }
    applyMix(0);
  }

  function ensure() {
    if (ctx && ctx.state !== 'closed') {
      buildBuses();
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    buses = null;
    buildBuses();
    return true;
  }

  function adopt(existing) {
    if (!existing || existing.state === 'closed') return false;
    if (ctx && ctx !== existing && ctx.state !== 'closed') return false;
    ctx = existing;
    if (!buses) buildBuses();
    return true;
  }

  function prime() {
    if (!ensure()) return Promise.resolve(false);
    return resumeInGesture(ctx);
  }

  function output(bus = 'ambience') {
    if (!ensure()) return null;
    return { ctx, destination: buses[bus] || buses.ambience };
  }

  function busLevel(name) {
    const mix = getMix();
    if (!mix || mix.mute[name]) return 0;
    const value = Number(mix.volume[name]);
    if (!Number.isFinite(value)) return 0;
    return Math.min(1, Math.max(0, value));
  }

  function applyMix() {
    if (!buses || !ctx) return;
    const now = ctx.currentTime;
    for (const name of BUSES) {
      const param = buses[name].gain;
      param.cancelScheduledValues(now);
      param.setValueAtTime(busLevel(name), now);
    }
  }

  function unlock() {
    return prime();
  }

  function stopSources(fade = 0.45) {
    const current = bed;
    bed = null;
    if (!current || !ctx) return;
    clearTimeout(current.timer);
    current.alive = false;
    const now = ctx.currentTime;
    const seconds = Math.max(0, fade);
    current.out.gain.cancelScheduledValues(now);
    current.out.gain.setValueAtTime(current.out.gain.value, now);
    current.out.gain.linearRampToValueAtTime(0, now + seconds);
    const when = now + seconds + 0.02;
    for (const src of current.sources) {
      try { src.stop(when); } catch { /* already stopped */ }
    }
  }

  function stopAmbience(fade = 0.45) {
    request += 1;
    stopSources(fade);
  }

  async function load(url) {
    if (cache.has(url)) return cache.get(url);
    const context = ctx;
    const response = await fetch(url);
    if (!response.ok) throw new Error('missing-audio');
    const bytes = await response.arrayBuffer();
    const copy = bytes.slice(0);
    const buffer = await context.decodeAudioData(copy);
    cache.set(url, buffer);
    return buffer;
  }

  function spawnSpan(state, buffer, when, fade) {
    if (!state.alive || bed !== state) return;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    src.connect(gain);
    gain.connect(state.out);
    const end = when + buffer.duration;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(1, when + fade);
    gain.gain.setValueAtTime(1, Math.max(when + fade + 0.01, end - fade));
    gain.gain.linearRampToValueAtTime(0, end);
    src.start(when);
    src.stop(end + 0.03);
    state.sources.push(src);
    src.onended = () => {
      const index = state.sources.indexOf(src);
      if (index >= 0) state.sources.splice(index, 1);
      src.disconnect(); gain.disconnect();
      if (!state.alive && !state.sources.length) state.out.disconnect();
    };
  }

  async function playClip(url) {
    if (bed && bed.alive && bed.url === url) {
      prime();
      return true;
    }
    const id = ++request;
    if (!ensure()) return false;
    const resumed = resumeInGesture(ctx);
    stopSources(0);
    let buffer;
    try {
      buffer = await load(url);
      await resumed;
    } catch {
      return false;
    }
    if (id !== request || !ctx || ctx.state === 'closed') return false;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(buses.ambience);
    const now = ctx.currentTime;
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(0.9, now + 0.35);
    const state = { out, sources: [], timer: 0, alive: true, url };
    bed = state;
    const fade = Math.min(1.2, buffer.duration / 3);
    let when = now + 0.05;
    spawnSpan(state, buffer, when, fade);
    const queue = () => {
      if (bed !== state) return;
      when += Math.max(0.4, buffer.duration - fade);
      spawnSpan(state, buffer, when, fade);
      const wait = (when - ctx.currentTime - 0.6) * 1000;
      state.timer = setTimeout(queue, Math.max(250, wait));
    };
    queue();
    return true;
  }

  function tone({ type = 'sine', from = 660, to = 0, dur = 0.06, gain = 0.03 }) {
    if (!ensure()) return;
    resumeInGesture(ctx);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    if (to > 0) osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + dur);
    amp.gain.setValueAtTime(Math.max(gain, 0.0001), ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(buses.sfx);
    osc.start();
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  function shutter() {
    tone({ type: 'square', from: 740, dur: 0.045, gain: 0.02 });
  }

  function chirp() {
    tone({ type: 'sine', from: 420, to: 1400, dur: 0.28, gain: 0.04 });
  }

  function blip() {
    tone({ type: 'square', from: 660, dur: 0.04, gain: 0.02 });
  }

  let musicTimer = 0;
  let musicProfile = '';
  let musicStep = 0;
  let musicVoices = [];

  const MUSIC_PROFILES = {
    T01: { scale: [0, 3, 5, 7, 10], root: 110, beat: 0.42, wave: 'triangle' },
    T08: { scale: [0, 2, 5, 7, 9], root: 73.42, beat: 0.72, wave: 'sine' },
    LMS: { scale: [0, 2, 5, 7, 9], root: 98, beat: 0.56, wave: 'sine' },
    SBS: { scale: [0, 2, 4, 7, 9], root: 123.47, beat: 0.62, wave: 'triangle' },
    CAR: { scale: [0, 2, 3, 7, 10], root: 82.41, beat: 0.68, wave: 'sine' },
    GLT: { scale: [0, 3, 5, 7, 10], root: 92.5, beat: 0.48, wave: 'triangle' },
    KRM: { scale: [0, 2, 5, 7, 10], root: 87.31, beat: 0.52, wave: 'sine' },
    DJB: { scale: [0, 3, 5, 7, 10], root: 65.41, beat: 0.8, wave: 'triangle' },
    BIKE: { scale: [0, 4, 7, 9, 11], root: 146.83, beat: 0.29, wave: 'triangle' },
    RACE: { scale: [0, 2, 3, 7, 10], root: 123.47, beat: 0.24, wave: 'sawtooth' },
    MIX: { scale: [0, 5, 7, 10, 12], root: 82.41, beat: 0.42, wave: 'triangle' },
    HOPPER: { scale: [0, 2, 4, 7, 9], root: 130.81, beat: 0.31, wave: 'triangle' },
    SPRINT: { scale: [0, 3, 5, 8, 10], root: 123.47, beat: 0.15, wave: 'triangle' },
    CHASE: { scale: [0, 3, 5, 7, 10], root: 110, beat: 0.19, wave: 'square' }
  };

  function stopMusic() {
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = 0;
    musicProfile = '';
    musicVoices.forEach((voice) => {
      try { voice.stop(ctx ? ctx.currentTime + 0.03 : 0); } catch { /* already ended */ }
    });
    musicVoices = [];
  }

  function startMusic(place = 'LMS') {
    if (!ensure()) return false;
    resumeInGesture(ctx);
    const profile = MUSIC_PROFILES[place] || MUSIC_PROFILES.T08;
    if (musicProfile === place && musicTimer) return true;
    stopMusic();
    musicProfile = place;
    musicStep = 0;
    const play = () => {
      if (!ctx || ctx.state === 'closed' || musicProfile !== place) return;
      const now = ctx.currentTime;
      const note = profile.scale[(musicStep * 3 + Math.floor(musicStep / 4)) % profile.scale.length];
      const octave = musicStep % 8 === 0 ? 1 : 2;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = profile.wave;
      osc.frequency.setValueAtTime(profile.root * Math.pow(2, note / 12) * octave, now);
      filter.type = 'lowpass';
      filter.frequency.value = 900 + (musicStep % 4) * 220;
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(place === 'GLT' ? 0.060 : 0.039, now + 0.035);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + profile.beat * 0.82);
      osc.connect(filter);
      filter.connect(amp);
      amp.connect(buses.music);
      osc.start(now);
      osc.stop(now + profile.beat * 0.9);
      osc.onended = () => { osc.disconnect(); filter.disconnect(); amp.disconnect(); };
      const isChase = place === 'CHASE' || place === 'SPRINT';
      if (isChase || place === 'GLT' || (place === 'BIKE' && musicStep % 4 === 0)) {
        const kick = ctx.createOscillator();
        const kickAmp = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(musicStep % (isChase ? 4 : 2) === 0 ? 105 : 72, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        kickAmp.gain.setValueAtTime(isChase ? 0.075 : 0.045, now);
        kickAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        kick.connect(kickAmp); kickAmp.connect(buses.music); kick.start(now); kick.stop(now + 0.14);
        kick.onended = () => { kick.disconnect(); kickAmp.disconnect(); };
        if (musicStep % 4 === 2) {
          const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.055), ctx.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
          const snare = ctx.createBufferSource(); snare.buffer = noise;
          const high = ctx.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 1400;
          const snareAmp = ctx.createGain(); snareAmp.gain.setValueAtTime(isChase ? 0.035 : 0.024, now); snareAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          snare.connect(high); high.connect(snareAmp); snareAmp.connect(buses.music); snare.start(now); snare.stop(now + 0.06);
          snare.onended = () => { snare.disconnect(); high.disconnect(); snareAmp.disconnect(); };
        }
      }
      musicStep += 1;
      musicTimer = setTimeout(play, profile.beat * 1000);
    };
    play();
    return true;
  }

  function snapshot() {
    const mix = getMix();
    return {
      state: ctx ? ctx.state : 'none',
      channels: ctx ? ctx.destination.channelCount : 0,
      bed: Boolean(bed && bed.alive),
      musicTheme: musicProfile,
      url: bed && bed.alive ? bed.url : '',
      sources: bed && bed.alive ? bed.sources.length : 0,
      gains: buses ? {
        music: buses.music.gain.value,
        ambience: buses.ambience.gain.value,
        sfx: buses.sfx.gain.value
      } : null,
      targets: {
        music: busLevel('music'),
        ambience: busLevel('ambience'),
        sfx: busLevel('sfx')
      },
      volumes: mix && mix.volume ? { ...mix.volume } : null,
      mute: mix && mix.mute ? { ...mix.mute } : null
    };
  }

  function dispose() {
    stopMusic();
    stopAmbience(0.2);
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
    buses = null;
  }

  return { unlock, prime, adopt, output, applyMix, playClip, stopAmbience, startMusic, stopMusic, shutter, chirp, blip, snapshot, dispose };
}
