// Version 0 player. The games no longer call this. The spoken file stays in the repository.
// The current signature is assets/gsb01-synth.js. See docs/WELCOME_SOUND.md.
export function createWelcomeSound(url = new URL('../audio/WELCOME_SOUND.wav', import.meta.url)) {
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.volume = 0.55;
  return {
    async play({ muted = false } = {}) {
      if (muted) return false;
      try {
        audio.currentTime = 0;
        await audio.play();
        return true;
      } catch {
        return false;
      }
    },
    stop() {
      audio.pause();
      audio.currentTime = 0;
    },
    setVolume(value) {
      audio.volume = Math.max(0, Math.min(1, Number(value) || 0));
    }
  };
}
