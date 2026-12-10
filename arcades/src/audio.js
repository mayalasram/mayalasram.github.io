import { resumeInGesture } from '../../shared/audio/resume.js';

/** Stereo buses. Music is a four-note synthesized motif. No samples. */
export function createAudio(getMix) {
  let ctx = null;
  let buses = null;
  let motifAt = -10;
  const mix = () => getMix();

  function buildBuses() {
    if (buses || !ctx) return;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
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

  let bed = null;
  let bedKind = '';
  let pilotTimer = 0;
  let pilotVoices = [];
  let pilotId = '';
  let splashAt = 0;
  let musicProbe = null;
  let rainProbe = null;

  function probe(node) {
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    node.connect(analyser);
    return analyser;
  }

  function energy(analyser) {
    if (!analyser) return 0;
    const bins = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(bins);
    let sum = 0;
    for (const value of bins) {
      const sample = (value - 128) / 128;
      sum += sample * sample;
    }
    return Math.sqrt(sum / bins.length);
  }

  function stopPilot() {
    if (pilotTimer) clearInterval(pilotTimer);
    pilotTimer = 0;
    pilotId = '';
    pilotVoices.forEach((voice) => {
      try { voice.stop(ctx ? ctx.currentTime + 0.03 : 0); } catch { /* already ended */ }
    });
    pilotVoices = [];
  }

  function pilotCity() {
    if (!ensure()) return false;
    resumeInGesture(ctx);
    if (pilotId === 'novi' && pilotTimer) return true;
    stopBed(0.15);
    stopPilot();
    pilotId = 'novi';
    const rain = ctx.createBuffer(2, ctx.sampleRate, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = rain.getChannelData(channel);
      let brown = 0;
      for (let i = 0; i < data.length; i += 1) {
        brown = (brown + (Math.random() * 2 - 1) * 0.08) * 0.96;
        data[i] = Math.max(-1, Math.min(1, brown + (Math.random() * 2 - 1) * 0.04));
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = rain;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(buses.ambience);
    src.start();
    rainProbe = probe(gain);
    pilotVoices.push(src);
    const drone = ctx.createOscillator();
    const droneGain = ctx.createGain();
    const left = ctx.createStereoPanner();
    drone.type = 'triangle';
    drone.frequency.value = 55;
    droneGain.gain.value = 0.02;
    left.pan.value = -0.3;
    drone.connect(droneGain);
    droneGain.connect(left);
    left.connect(buses.music);
    drone.start();
    musicProbe = probe(droneGain);
    pilotVoices.push(drone);
    const scale = [0, 3, 7, 10, 12, 10, 7, 3];
    let step = 0;
    const play = () => {
      if (!ctx || pilotId !== 'novi') return;
      const now = ctx.currentTime;
      const degree = scale[step % scale.length];
      const lead = ctx.createOscillator();
      const amp = ctx.createGain();
      const right = ctx.createStereoPanner();
      lead.type = 'sine';
      lead.frequency.value = 220 * Math.pow(2, degree / 12);
      right.pan.value = 0.35;
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(0.028, now + 0.03);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      lead.connect(amp);
      amp.connect(right);
      right.connect(buses.music);
      lead.start(now);
      lead.stop(now + 0.46);
      step += 1;
    };
    play();
    pilotTimer = setInterval(play, 520);
    return true;
  }

  function splash() {
    if (!pilotId) return;
    if (ctx && ctx.currentTime - splashAt < 0.32) return;
    splashAt = ctx ? ctx.currentTime : splashAt + 1;
    tone('sfx', { type: 'triangle', freq: 180, to: 70, dur: 0.08, gain: 0.03 });
  }

  function ambience(kind) {
    if (!ensure()) return;
    resumeInGesture(ctx);
    stopPilot();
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
      mute: m && m.mute ? { ...m.mute } : null,
      pilot: pilotId,
      musicOn: Boolean(pilotTimer),
      musicLevel: Number(energy(musicProbe).toFixed(4)),
      rainLevel: Number(energy(rainProbe).toFixed(4)),
      splashAt
    };
  }

  function dispose() {
    stopPilot();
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

  return { unlock, prime, adopt, output, apply, blip, glass, chime, motif, ambience, stopBed, pilotCity, splash, dispose, tone, eqChain, snapshot };
}
