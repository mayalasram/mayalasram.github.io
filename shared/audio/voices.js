import {chatter,hush} from './chatter.mjs?v=flow1';
export const tunisCast = {
  Zoufri: 'zoufri', Zoufreya: 'zoufreya', Emine: 'emine', Neighbor: 'neighbor',
  Driver: 'driver', 'Hamma Guediri': 'hamma', Officer: 'officer', RAMBO: 'rambo',
  BORHEN: 'borhen', Nour: 'nour', Bride: 'bride', Potter: 'potter', Fisherman: 'fisherman'
};

export const belgradeCast = {
  Nika: 'nika', Vuk: 'vuk', Ana: 'ana', 'Baka Zora': 'baka-zora', Neda: 'neda',
  Luka: 'luka', Marko: 'marko', Mila: 'mila', Dragan: 'dragan', Petar: 'petar',
  Director: 'director', Miki: 'miki', Organizer: 'organizer'
};

// Each slot will contain exact scripted cues and their relative recording paths.
// A slot can be filled independently, with the other speakers still using text.
export const tunisTakes = {
  zoufri: {}, zoufreya: {}, emine: {}, neighbor: {}, driver: {}, hamma: {},
  officer: {}, rambo: {}, borhen: {}, nour: {}, bride: {}, potter: {}, fisherman: {}
};

export const belgradeTakes = {
  nika: {}, vuk: {}, ana: {}, 'baka-zora': {}, neda: {}, luka: {}, marko: {},
  mila: {}, dragan: {}, petar: {}, director: {}, miki: {}, organizer: {}
};

export function createVoicePlayer(takes, getVolume) {
  let playing = null;

  function stop() {
    hush();
    if (!playing) return;
    playing.pause();
    playing = null;
  }

  function play(actor, cue) {
    stop();
    const cues = takes[actor];
    const path = cues && Object.hasOwn(cues,cue) ? cues[cue] : null;
    const volume = getVolume();
    if (volume <= 0) return;
    if (!path) return chatter(actor,cue,volume);
    const take = new Audio(new URL(path, import.meta.url).href);
    playing = take;
    take.volume = Math.min(1, volume);
    take.play().catch(() => {
      if (playing === take) playing = null;
    });
  }

  return { play, stop };
}
