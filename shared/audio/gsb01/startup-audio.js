import {output as gfOutput} from '../output.mjs';
import { resumeInGesture } from '../resume.js';
// Startup playback only. This module does not import either game.
import { GSB } from './config.js';

let ctx = null;
let buffer = null;
let source = null;
let gain = null;
let loading = null;
let loadedUrl = '';

function halt() {
  if (source) {
    try { source.stop(); } catch { /* already stopped */ }
    source.disconnect();
    source = null;
  }
  if (gain) {
    gain.disconnect();
    gain = null;
  }
}

export function startupStatus() {
  return {
    playing: Boolean(source),
    open: Boolean(ctx),
    duration: buffer ? buffer.duration : 0,
    channels: buffer ? buffer.numberOfChannels : 0
  };
}

export function createStartup(file = GSB.file) {
  const url = String(file);

  async function load() {
    if (buffer && loadedUrl === url) return buffer;
    if (!loading || loadedUrl !== url) {
      loadedUrl = url;
      buffer = null;
      const context = ctx;
      if (!context) throw Error('Audio is unavailable.');
      loading = (async () => {
        const response = await fetch(url);
        if (!response.ok) throw new Error('The signature did not load.');
        const bytes = await response.arrayBuffer();
        if (ctx !== context) throw Error('Startup was left.');
        const decoded = await context.decodeAudioData(bytes.slice(0));
        if (ctx !== context) throw Error('Startup was left.');
        if (decoded.numberOfChannels < 2) throw new Error('The signature is not stereo.');
        if (decoded.duration < 23.5 || decoded.duration > 24.5) throw new Error('The signature length is wrong.');
        buffer = decoded;
        return buffer;
      })().catch((error) => {
        if (ctx === context) { loading = null; buffer = null; }
        throw error;
      });
    }
    return loading;
  }

  return {
    arm() {
      const AudioContextType = window.AudioContext || window.webkitAudioContext;
      if (!ctx && AudioContextType) {
        try { ctx = new AudioContextType(); } catch { return Promise.resolve(false); }
      }
      return resumeInGesture(ctx);
    },
    async load() {
      return load();
    },
    async start() {
      const context = ctx;
      const decoded = await load();
      if (ctx !== context || !context || context.state !== 'running') return;
      halt();
      gain = ctx.createGain();
      gain.gain.value = 0.9;
      gain.connect(gfOutput(ctx));
      source = ctx.createBufferSource();
      source.buffer = decoded;
      source.loop = true;
      source.connect(gain);
      source.start();
      return startupStatus();
    },
    context() {
      return ctx && ctx.state !== 'closed' ? ctx : null;
    },
    fadeOut(ms = GSB.fadeMs, { keepContext = false } = {}) {
      if (!ctx || !gain || !source) {
        halt();
        if (ctx && !keepContext) {
          const current = ctx;
          ctx = null;
          buffer = null;
          loading = null;
          current.close().catch(() => {});
        } else if (keepContext) {
          ctx = null;
          buffer = null;
          loading = null;
        }
        return Promise.resolve();
      }
      const seconds = Math.max(0.05, ms / 1000);
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + seconds);
      return new Promise((resolve) => {
        window.setTimeout(() => {
          halt();
          if (ctx) {
            const current = ctx;
            ctx = null;
            buffer = null;
            loading = null;
            if (!keepContext) current.close().catch(() => {});
          }
          resolve();
        }, seconds * 1000 + 30);
      });
    },
    release() {
      halt();
      if (ctx) {
        const current = ctx;
        ctx = null;
        buffer = null;
        loading = null;
        current.close().catch(() => {});
      }
    }
  };
}
