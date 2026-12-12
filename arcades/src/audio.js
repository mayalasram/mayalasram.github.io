import {output as gfOutput} from '../../shared/audio/output.mjs';
import { resumeInGesture } from '../../shared/audio/resume.js';

const THEMES = {
  street: { beat: 350, root: 130.81, notes: [0, 3, 7, 10, 7, 3, 5, -1, 2, 5, 8, 12, 8, 5, 3, -1] },
  club: { beat: 235, root: 110, notes: [0, 0, 7, 3, 10, 7, 3, -1, 0, 0, 7, 3, 12, 10, 7, -1] },
  escape: { beat: 180, root: 98, notes: [0, 7, 0, 10, 8, 7, 3, -1, 0, 12, 7, 10, 3, 8, 7, -1] },
  sprint: { beat: 142, root: 110, notes: [0, 3, 0, 7, 8, 10, 7, 3, 0, 5, 10, 12, 10, 5, 3, -1] },
  puzzle: { beat: 410, root: 110, notes: [0, -1, 7, 5, 3, -1, 8, -1, 2, 5, 7, -1, 3, 5, 2, -1] },
  underpass: { beat: 290, root: 146.83, notes: [0, 3, 7, 3, 10, 7, 5, -1, 3, 5, 10, 12, 7, 5, 3, -1] },
  map: { beat: 495, root: 146.83, notes: [0, 7, 12, -1, 10, 7, 5, -1, 3, 5, 7, -1, 2, 5, 3, -1] }
};

/** One context with separate stereo buses for music, ambience and effects. */
export function createAudio(getMix) {
  let ctx = null;
  let buses = null;
  let motifAt = -10;
  const mix = () => getMix();

  function buildBuses() {
    if (buses || !ctx) return;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(gfOutput(ctx));
    buses = { music: ctx.createGain(), ambience: ctx.createGain(), sfx: ctx.createGain() };
    for (const gain of Object.values(buses)) gain.connect(master);
    apply();
  }

  function ensure() {
    if (ctx && ctx.state !== 'closed') {
      buildBuses();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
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

  function level(name) {
    const m = mix();
    if (!m || m.mute[name]) return 0;
    const n = Number(m.volume[name]);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
  }

  function apply() {
    if (!buses || !ctx) return;
    const now = ctx.currentTime;
    for (const name of ['music', 'ambience', 'sfx']) {
      const p = buses[name].gain;
      p.cancelScheduledValues(now);
      p.setValueAtTime(level(name), now);
    }
  }

  function unlock() {
    return prime();
  }

  function tone(bus, { type = 'sine', freq = 440, dur = 0.08, gain = 0.04, to = 0 }) {
    if (!ensure()) return;
    resumeInGesture(ctx);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (to > 0) osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(buses[bus]);
    osc.start();
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  function blip() { tone('sfx', { type: 'square', freq: 620, dur: 0.04, gain: 0.02 }); }
  function glass() { tone('sfx', { type: 'sine', freq: 880, to: 1320, dur: 0.12, gain: 0.04 }); }
  function chime() { tone('sfx', { type: 'triangle', freq: 523, dur: 0.2, gain: 0.05 }); }

  function motif() {
    if (!ensure()) return;
    resumeInGesture(ctx);
    if (ctx.currentTime - motifAt < 1.7) return;
    motifAt = ctx.currentTime;
    const notes = [220, 261.63, 329.63, 392];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      const t = ctx.currentTime + i * 0.42;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime(0.02, t + 0.04);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(amp);
      amp.connect(buses.music);
      osc.start(t);
      osc.onended = () => { osc.disconnect(); amp.disconnect(); };
      osc.stop(t + 0.4);
    });
  }

  let theme = '';
  let musicTimer = 0;

  function stopMusic() {
    clearTimeout(musicTimer);
    theme = '';
  }

  function startMusic(kind) {
    if (theme === kind || !ensure()) return;
    stopMusic();
    theme = kind;
    const { notes, root, beat } = THEMES[kind];
    let index = 0;
    function tick() {
      if (ctx.state === 'running') {
        const note = notes[index % notes.length];
        if (note !== -1) tone('music', { type: 'triangle', freq: root * 2 ** (1 + note / 12), dur: beat / 1150, gain: 0.064 });
        if (index % 4 === 0) tone('music', { freq: index % 16 < 8 ? root : root * 0.75, dur: beat / 700, gain: 0.054 });
        if ((kind === 'escape' || kind === 'sprint') && index % 4 === 2) {
          tone('music', { type: 'square', freq: 240, to: 80, dur: 0.055, gain: 0.018 });
        }
        index += 1;
      }
      musicTimer = setTimeout(tick, beat);
    }
    tick();
  }

  let bed = null;
  let bedKind = '';
  function ambience(kind) {
    if (!ensure()) return;
    resumeInGesture(ctx);
    if (bed && bedKind === kind) {
      const now = ctx.currentTime;
      bed.gain.gain.cancelScheduledValues(now);
      bed.gain.gain.setValueAtTime(bed.gain.gain.value, now);
      bed.gain.gain.linearRampToValueAtTime(kind === 'club' ? 0.08 : 0.05, now + 0.2);
      return;
    }
    stopBed(0);
    const src = ctx.createBufferSource();
    const len = ctx.sampleRate;
    const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c += 1) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (kind === 'club' ? 0.4 : 0.25);
    }
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = kind === 'club' ? 280 : 700;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(buses.ambience);
    const now = ctx.currentTime;
    gain.gain.linearRampToValueAtTime(kind === 'club' ? 0.08 : 0.05, now + 0.6);
    src.start();
    src.onended = () => { src.disconnect(); filter.disconnect(); gain.disconnect(); };
    bed = { src, gain };
    bedKind = kind;
  }

  function stopBed(fade = 0.4) {
    if (!bed || !ctx) return;
    const now = ctx.currentTime;
    const seconds = Math.max(0, fade);
    bed.gain.gain.cancelScheduledValues(now);
    bed.gain.gain.setValueAtTime(bed.gain.gain.value, now);
    bed.gain.gain.linearRampToValueAtTime(0, now + seconds);
    try { bed.src.stop(now + seconds + 0.02); } catch { /* already stopped */ }
    bed = null;
    bedKind = '';
  }

  function snapshot() {
    const m = mix();
    return {
      state: ctx ? ctx.state : 'none',
      channels: ctx ? ctx.destination.channelCount : 0,
      bed: Boolean(bed),
      musicTheme: theme,
      url: bedKind,
      sources: bed ? 1 : 0,
      gains: buses ? {
        music: buses.music.gain.value,
        ambience: buses.ambience.gain.value,
        sfx: buses.sfx.gain.value
      } : null,
      targets: {
        music: level('music'),
        ambience: level('ambience'),
        sfx: level('sfx')
      },
      volumes: m && m.volume ? { ...m.volume } : null,
      mute: m && m.mute ? { ...m.mute } : null
    };
  }

  function dispose() {
    stopMusic();
    stopBed(0.15);
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
    ctx = null;
    buses = null;
    motifAt = -10;
  }

  function eqChain() {
    if (!ensure()) return null;
    resumeInGesture(ctx);
    const voices = [100, 1000, 6000].map((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.035;
      osc.connect(gain);
      return { osc, gain };
    });
    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 150;
    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 1000;
    mid.Q.value = 1;
    const high = ctx.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 4000;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.75;
    voices.forEach(({ gain }) => gain.connect(low));
    low.connect(mid);
    mid.connect(high);
    high.connect(analyser);
    analyser.connect(buses.sfx);
    voices.forEach(({ osc }) => osc.start());
    return {
      set(gains) {
        low.gain.value = gains[0];
        mid.gain.value = gains[1];
        high.gain.value = gains[2];
      },
      levels() {
        const bins = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(bins);
        const hz = ctx.sampleRate / analyser.fftSize;
        const at = (freq) => bins[Math.min(bins.length - 1, Math.round(freq / hz))] / 255;
        return [at(120), at(1000), at(5000)];
      },
      stop() {
        voices.forEach(({ osc }) => { try { osc.stop(); } catch { /* ended */ } });
        analyser.disconnect();
      }
    };
  }

  return { unlock, prime, adopt, output, apply, blip, glass, chime, motif, startMusic, stopMusic, ambience, stopBed, dispose, tone, eqChain, snapshot };
}
