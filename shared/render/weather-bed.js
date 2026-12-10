/** Stereo noise on the existing ambience bus. It never opens a second context. */

const beds = new WeakMap();

export function syncWeatherBed(audio, climate, allow) {
  if (!audio || typeof audio.output !== 'function') return;
  const kind = allow && climate ? climate.weather : 'clear';
  const want = kind === 'rain' || kind === 'heavy' || kind === 'wind';
  const current = beds.get(audio);
  if (!want) {
    if (current && current.ctx && current.ctx.state !== 'closed') {
      current.gain.gain.setTargetAtTime(0, current.ctx.currentTime, 0.15);
    }
    return;
  }
  const link = audio.output('ambience');
  if (!link || !link.ctx || !link.destination) return;
  let bed = current && current.ctx === link.ctx ? current : null;
  if (!bed) {
    const { ctx, destination } = link;
    const buffer = ctx.createBuffer(2, ctx.sampleRate, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let value = 0;
      for (let i = 0; i < data.length; i += 1) {
        value = value * 0.97 + (Math.random() * 2 - 1) * 0.03;
        data[i] = value * (channel === 0 ? 1 : 0.82);
      }
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start();
    bed = { ctx, gain, filter };
    beds.set(audio, bed);
  }
  const level = kind === 'heavy' ? 0.07 : kind === 'wind' ? 0.03 : 0.045;
  bed.filter.frequency.setTargetAtTime(kind === 'wind' ? 240 : 860, bed.ctx.currentTime, 0.2);
  bed.gain.gain.setTargetAtTime(level, bed.ctx.currentTime, 0.25);
}
