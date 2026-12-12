import {output as gfOutput} from '../../shared/audio/output.mjs';
import {gfLabel} from '../../shared/locale/lang.mjs';
import {vignette} from '../../shared/render/vignettes.js';
/**
 * T01 Frequency Control.
 * Signal, when audio is running:
 * sine oscillators at 100, 1000 and 6000 Hz
 * -> GainNode 0.035
 * -> BiquadFilter lowshelf 150 Hz
 * -> BiquadFilter peaking 1000 Hz (Q left at the Web Audio default, 1)
 * -> BiquadFilter highshelf 4000 Hz
 * -> AnalyserNode (fftSize 256, smoothingTimeConstant 0.75) for the meter
 * -> destination, or the story sfx bus when a shared context is passed
 * No field recording is used. Sliders are exact integer dB from -12 to 12.
 */
export function eq(root, finish, options = {}) {
  let ctx = null;
  let owns = true;
  let osc = [];
  let filters = [];
  let analyser = null;
  let meter = 0;
  let dead = false;
  let step = 0;
  let challenge = false;
  const bands = ['Low', 'Mid', 'High'];
  const tasks = [
    { gains: [-6, 0, 0], text: 'Low shelf: the bass is heavy. Set Low (150 Hz) to −6 dB. Leave Mid and High at 0.' },
    { gains: [0, -6, 0], text: 'Peaking: the middle is crowded. Set Mid (1000 Hz) to −6 dB. Leave Low and High at 0.' },
    { gains: [0, 0, 6], text: 'High shelf: the ceiling is dull. Set High (4000 Hz) to +6 dB. Leave Low and Mid at 0.' },
    { gains: [-6, 0, 3], text: 'Together now. Low −6 dB, Mid 0 dB, High +3 dB.' },
    { gains: [0, -6, -3], text: 'The shout sits in the middle, and the top is a little sharp. Low 0, Mid −6, High −3.' }
  ];

  const intro = document.createElement('p');
  intro.textContent = 'Emine: Ma fammech guest list rahou! Na77i chwaya mel bass, bech nti7ou el plafond! Three bands. Listen, then move one thing at a time.';
  root.append(vignette('tunis-mix'),intro);
  const mode = document.createElement('button');
  mode.type = 'button';
  mode.textContent = 'Challenge mix';
  mode.setAttribute('aria-pressed', 'false');
  mode.title = 'Hide the numeric targets. Match the pink markers on the meter.';
  root.append(mode);

  const task = document.createElement('p');
  task.setAttribute('aria-live', 'polite');
  root.append(task);

  const hearts = document.createElement('div');
  hearts.className = 'heart-row';
  hearts.setAttribute('aria-hidden', 'true');
  root.append(hearts);

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 96;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.draggable = false;
  root.append(canvas);
  const gfx = canvas.getContext('2d');

  const play = document.createElement('button');
  play.type = 'button';
  play.textContent = 'Start / stop sound';
  root.append(play);

  const inputs = [];
  const readouts = [];
  ['Low 150 Hz', 'Mid 1000 Hz', 'High 4000 Hz'].forEach((name, index) => {
    const label = document.createElement('label');
    label.textContent = name + ' · dB ';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '-12';
    slider.max = '12';
    slider.step = '1';
    slider.value = '0';
    slider.setAttribute('aria-label', name);
    const readout = document.createElement('span');
    readout.textContent = '0';
    label.append(slider, readout);
    root.append(label);
    inputs.push(slider);
    readouts.push(readout);
    slider.addEventListener('input', () => {
      readout.textContent = slider.value;
      if (filters[index]) filters[index].gain.value = Number(slider.value);
    });
  });

  function silence() {
    for (const node of osc) {
      try { node.stop(); } catch { /* already stopped */ }
      try { node.disconnect(); } catch { /* already disconnected */ }
    }
    osc = [];
    filters = [];
    if (analyser) {
      try { analyser.disconnect(); } catch { /* already disconnected */ }
    }
    analyser = null;
    if (gain) {
      try { gain.disconnect(); } catch { /* already disconnected */ }
      gain = null;
    }
    if (ctx && owns) ctx.close().catch(() => {});
    ctx = null;
  }

  function bandEnergy(index) {
    if (!analyser) return 0;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(bins);
    const width = ctx.sampleRate / analyser.fftSize;
    const centers = [150, 1000, 4000];
    const center = Math.round(centers[index] / width);
    let total = 0;
    let count = 0;
    for (let i = Math.max(0, center - 1); i <= Math.min(bins.length - 1, center + 1); i += 1) {
      total += bins[i];
      count += 1;
    }
    return count ? total / count : 0;
  }

  function draw() {
    if (dead) return;
    gfx.fillStyle = '#b8bdb5';
    gfx.fillRect(0, 0, 320, 96);
    const target = tasks[step] ? tasks[step].gains : [0, 0, 0];
    for (let i = 0; i < 3; i += 1) {
      const value = Number(inputs[i].value);
      const barX = 28 + i * 100;
      const barY = 80 - ((value + 12) / 24) * 64;
      const targetY = Math.round(80 - ((target[i] + 12) / 24) * 64);
      gfx.fillStyle = '#8A958A';
      gfx.fillRect(barX, 16, 36, 64);
      gfx.fillStyle = value === target[i] ? '#276740' : '#303934';
      gfx.fillRect(barX, barY, 36, 80 - barY);
      gfx.fillStyle = '#AA286D';
      gfx.fillRect(barX - 4, targetY - 1, 44, 3);
      const energy = Math.min(20, bandEnergy(i) / 12);
      if (energy) {
        gfx.fillStyle = '#C6A563';
        gfx.fillRect(barX + 42, 80 - energy, 5, energy);
      }
      gfx.fillStyle = '#303934';
      gfx.font = '10px monospace';
      gfLabel(gfx, bands[i].toUpperCase(), barX + 2, 92);
    }
    meter = requestAnimationFrame(draw);
  }

  let gain = null;
  function onSound(event) {
    const on = Boolean(event.detail && event.detail.on);
    if (gain) gain.gain.value = on ? 0.035 : 0;
    if (on && ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  window.addEventListener('girvinia-sound', onSound);

  play.addEventListener('click', async () => {
    if (dead) return;
    if (ctx) {
      silence();
      return;
    }
    try {
      const shared = typeof options.context === 'function' ? options.context() : null;
      if (shared && shared.ctx && shared.ctx.state !== 'closed') {
        ctx = shared.ctx;
        owns = false;
      } else {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioCtx();
        owns = true;
      }
      gain = ctx.createGain();
      gain.gain.value = document.body.dataset.sound === 'off' ? 0 : 0.035;
      let last = gain;
      filters = inputs.map((slider, index) => {
        const filter = ctx.createBiquadFilter();
        filter.type = ['lowshelf', 'peaking', 'highshelf'][index];
        filter.frequency.value = [150, 1000, 4000][index];
        filter.gain.value = Number(slider.value);
        last.connect(filter);
        last = filter;
        return filter;
      });
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.75;
      last.connect(analyser);
      analyser.connect(shared && shared.destination ? shared.destination : gfOutput(ctx));
      for (const hz of [100, 1000, 6000]) {
        const node = ctx.createOscillator();
        node.frequency.value = hz;
        node.connect(gain);
        node.start();
        osc.push(node);
      }
      await ctx.resume();
    } catch {
      silence();
      show('Audio unavailable. The visual mix still works. ');
    }
  });

  function show(prefix = '') {
    const current = tasks[Math.min(step, tasks.length - 1)];
    const prompt = challenge ? 'Match each bar to its pink target.' : current.text;
    task.textContent = prefix + 'Mix ' + Math.min(step + 1, tasks.length) + ' of ' + tasks.length + '. ' + prompt;
  }

  mode.addEventListener('click', () => {
    challenge = !challenge;
    mode.setAttribute('aria-pressed', String(challenge));
    show();
  });

  const check = document.createElement('button');
  check.type = 'button';
  check.textContent = 'Check';
  root.append(check);
  check.addEventListener('click', () => {
    if (dead || step >= tasks.length) return;
    const mismatched = bands.flatMap((band, index) => {
      const difference = tasks[step].gains[index] - Number(inputs[index].value);
      return difference === 0 ? [] : [band + (difference > 0 ? ' up' : ' down')];
    });
    if (mismatched.length) {
      show('Still to adjust: ' + mismatched.join(', ') + '. ');
      return;
    }
    const heart = document.createElement('span');
    heart.className = 'pixel-heart';
    hearts.append(heart);
    step += 1;
    if (step >= tasks.length) {
      cleanup();
      finish();
      return;
    }
    inputs.forEach((slider, index) => {
      slider.value = '0';
      readouts[index].textContent = '0';
      if (filters[index]) filters[index].gain.value = 0;
    });
    show();
  });

  function cleanup() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(meter);
    window.removeEventListener('girvinia-sound', onSound);
    silence();
  }

  show();
  meter = requestAnimationFrame(draw);
  return cleanup;
}
