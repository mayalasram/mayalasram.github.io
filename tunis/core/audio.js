const BUSES = ['music', 'ambience', 'sfx'];

/**
 * Three buses: music, ambience, sound effects.
 * Music has a gain and no buffer in this version.
 * Coastal ambience is a decoded excerpt, faded and crossfaded in this graph.
 * Sound effects are short oscillators. They do not use the field recording.
 */
export function createAudio(getMix) {
  let ctx = null;
  let buses = null;
  let bed = null;
  let request = 0;
  const cache = new Map();

  function ensure() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    const master = ctx.createGain();
    master.connect(ctx.destination);
    buses = {};
    for (const name of BUSES) {
      const gain = ctx.createGain();
      gain.connect(master);
      buses[name] = gain;
    }
    applyMix(0);
    return true;
  }

  function busLevel(name) {
    const mix = getMix();
    if (!mix || mix.mute[name]) return 0;
    const value = Number(mix.volume[name]);
    if (!Number.isFinite(value)) return 0;
    return Math.min(1, Math.max(0, value));
  }

  function applyMix(seconds = 0.05) {
    if (!buses || !ctx) return;
    const now = ctx.currentTime;
    for (const name of BUSES) {
      const param = buses[name].gain;
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(busLevel(name), now + seconds);
    }
  }

  function unlock() {
    if (!ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function stopSources(fade = 0.45) {
    const current = bed;
    bed = null;
    if (!current || !ctx) return;
    clearTimeout(current.timer);
    current.alive = false;
    const now = ctx.currentTime;
    current.out.gain.cancelScheduledValues(now);
    current.out.gain.setValueAtTime(current.out.gain.value, now);
    current.out.gain.linearRampToValueAtTime(0, now + fade);
    const when = now + fade + 0.05;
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
    const response = await fetch(url);
    if (!response.ok) throw new Error('missing-audio');
    const bytes = await response.arrayBuffer();
    const copy = bytes.slice(0);
    const buffer = await ctx.decodeAudioData(copy);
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
    };
  }

  async function playClip(url) {
    const id = ++request;
    if (!unlock()) return false;
    stopSources(0.35);
    let buffer;
    try {
      buffer = await load(url);
    } catch {
      return false;
    }
    if (id !== request || !ctx) return false;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(buses.ambience);
    const now = ctx.currentTime;
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(0.9, now + 0.8);
    const state = { out, sources: [], timer: 0, alive: true };
    bed = state;
    const fade = 1.2;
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
    if (!unlock()) return;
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

  function dispose() {
    stopAmbience(0.2);
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
      buses = null;
    }
  }

  return { unlock, applyMix, playClip, stopAmbience, shutter, chirp, blip, dispose };
}
