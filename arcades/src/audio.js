/** Stereo buses. Music is a four-note synthesized motif. No samples. */
export function createAudio(getMix) {
  let ctx = null;
  let buses = null;
  let motifTimer = 0;
  const mix = () => getMix();

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const master = ctx.createGain();
    master.connect(ctx.destination);
    buses = { music: ctx.createGain(), ambience: ctx.createGain(), sfx: ctx.createGain() };
    for (const gain of Object.values(buses)) gain.connect(master);
    apply();
    return true;
  }

  function level(name) {
    const m = mix();
    if (!m || m.mute[name]) return 0;
    const n = Number(m.volume[name]);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
  }

  function apply() {
    if (!buses) return;
    const now = ctx.currentTime;
    for (const name of ['music', 'ambience', 'sfx']) {
      const p = buses[name].gain;
      p.cancelScheduledValues(now);
      p.setValueAtTime(p.value, now);
      p.linearRampToValueAtTime(level(name), now + 0.05);
    }
  }

  function unlock() {
    if (!ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function tone(bus, { type = 'sine', freq = 440, dur = 0.08, gain = 0.04, to = 0 }) {
    if (!unlock()) return;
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
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  function blip() { tone('sfx', { type: 'square', freq: 620, dur: 0.04, gain: 0.02 }); }
  function glass() { tone('sfx', { type: 'sine', freq: 880, to: 1320, dur: 0.12, gain: 0.04 }); }
  function chime() { tone('sfx', { type: 'triangle', freq: 523, dur: 0.2, gain: 0.05 }); }

  function motif() {
    if (!unlock()) return;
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
      osc.stop(t + 0.4);
    });
  }

  let bed = null;
  function ambience(kind) {
    if (!unlock()) return;
    stopBed(0.2);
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
    bed = { src, gain };
  }

  function stopBed(fade = 0.4) {
    if (!bed || !ctx) return;
    const now = ctx.currentTime;
    bed.gain.gain.cancelScheduledValues(now);
    bed.gain.gain.setValueAtTime(bed.gain.gain.value, now);
    bed.gain.gain.linearRampToValueAtTime(0, now + fade);
    try { bed.src.stop(now + fade + 0.05); } catch { /* already stopped */ }
    bed = null;
  }

  function dispose() {
    clearTimeout(motifTimer);
    stopBed(0.15);
    if (ctx) ctx.close().catch(() => {});
    ctx = null;
  }

  function eqChain() {
    if (!unlock()) return null;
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

  return { unlock, apply, blip, glass, chime, motif, ambience, stopBed, dispose, tone, eqChain };
}
