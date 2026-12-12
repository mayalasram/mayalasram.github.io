import {streetSpeech} from '../../shared/characters/speech.js?v=say2';
import {gfLabel} from '../../shared/locale/lang.mjs';
import { tunisCast } from '../../shared/audio/voices.js';
import { namePlate } from '../../shared/characters/visibility.js?v=walk1';
import { openChase } from './chase-game.js?v=flow1';
import { chaseRoute } from './chase-routes.js';
import { drawInstrument, playGouletteDuo } from './percussion-duo.js';
import { rideBicycle } from './bicycle.js';
import { createActor } from '../../shared/characters/sprites.js';
import { finishQuest, openQuest, remember } from '../../shared/encounters/model.js';
import { sampleClimate } from '../../shared/render/climate.js';

const HAMMA_STREETS = new Set(['T01', 'LMS', 'GLT', 'CAR']);

function seed(text) {
  let hash = 0;
  for (const char of text) hash = (Math.imul(hash, 33) + char.charCodeAt(0)) >>> 0;
  return hash;
}

function actor(id) {
  return createActor(id);
}

export function createStreet({ district, state, hooks, scene }) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bag = state.urban;
  const rand = seed(district.id);
  const crowd = [
    { kind: 'walk', id: 'npc:ped-' + district.id + '-a', x: 40 + (rand % 50), y: 132, vx: 16 },
    { kind: 'walk', id: 'npc:ped-' + district.id + '-b', x: 180, y: 146, vx: -14 },
    { kind: 'walk', id: 'npc:vendor-' + district.id, x: 78, y: 126, vx: 0 },
    { kind: 'cycle', id: 'npc:cycle-' + district.id, x: 20, y: 156, vx: 36 },
    { kind: 'music', id: 'npc:music-' + district.id, x: 250, y: 138, vx: 0 }
  ].map((body) => ({ ...body, actor: actor(body.id), talk: 0 }));
  const bus = { x: (rand % 80), y: 108 };
  const here = HAMMA_STREETS.has(district.id);
  const petiteSicile = district.id === 'GLT';
  const rambo = petiteSicile ? { x: 112, y: 146, actor: actor('npc:rambo') } : null;
  const borhen = petiteSicile ? { x: 142, y: 146, actor: actor('npc:borhen') } : null;
  const hamma = here ? { x: 168, y: 150, vx: 18, mode: 'wander', laps: 0, actor: actor('npc:hamma') } : null;
  const officer = here ? { x: 24, y: 118, vx: 22, actor: actor('npc:officer') } : null;
  // Keep the bicycle outside the percussion duo's interaction radius in Petite Sicile.
  const bike = petiteSicile
    ? { x: 73, y: 105, shown: false }
    : { x: district.kiosk ? district.kiosk.x + 28 : 110, y: 158, shown: false };
  let activity = null;
  let disposed = false;
  let panel = null;

  function snapshot() {
    return {
      district: district.id,
      hamma: hamma ? { x: Math.round(hamma.x), y: hamma.y, pose: hamma.actor.pose(), mode: hamma.mode } : null,
      officer: officer ? { x: Math.round(officer.x), y: officer.y, pose: officer.actor.pose() } : null,
      duo: petiteSicile ? { rambo: [rambo.x, rambo.y], borhen: [borhen.x, borhen.y] } : null,
      crowd: crowd.length,
      quests: { ...bag.quests },
      met: bag.met
    };
  }

  function publish() {
    window.__girviniaStreet = snapshot;
  }

  function near(player, point, reach) {
    return Math.hypot(player.x - point.x, player.y - point.y) < reach;
  }

  function say(text) {
    hooks.say(text);
  }

  function save() {
    hooks.save();
    publish();
  }

  function closePanel() {
    if (panel) hooks.voice?.stop();
    if (panel) panel.remove();
    panel = null;
  }

  function portrait(id, pose) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 80;
    canvas.style.cssText = 'float:left;width:48px;height:60px;image-rendering:pixelated;margin:0 12px 8px 0;background:#263D2B';
    canvas.setAttribute('aria-hidden', 'true');
    const who = createActor(id);
    who.set(pose);
    who.draw(canvas.getContext('2d'), 8, 4, 3);
    return canvas;
  }

  function openPanel(title, text, choices) {
    closePanel();
    hooks.voice?.play(tunisCast[title] || (title.includes('RAMBO') ? 'rambo' : undefined), text);
    panel = document.createElement('div');
    panel.className = 'lcd-dialogue';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', title);
    const name = document.createElement('p');
    name.className = 'lcd-name';
    name.textContent = title;
    const body = document.createElement('p');
    body.textContent = text;
    const portraitId = title.startsWith('Officer') ? 'npc:officer' : title.includes('RAMBO') ? 'npc:rambo' : 'npc:hamma';
    panel.append(name, portrait(portraitId, 'talk'), body);
    for (const choice of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.label;
      button.addEventListener('click', () => {
        closePanel();
        choice.run();
        const view = scene.querySelector('canvas');
        if (!activity && view) view.focus();
      });
      panel.append(button);
    }
    streetSpeech(scene,panel,()=>{closePanel();scene.querySelector('canvas')?.focus()});
    panel.querySelector('button').focus({preventScroll:true});
  }

  function returnFromActivity() {
    activity = null;
    if (disposed) return;
    hooks.challengeMusic?.(null);
    scene.querySelector('canvas')?.focus();
  }

  function startChase(kind = 'hamma') {
    const duoRun = kind === 'duo';
    activity = openChase({
      route: chaseRoute(district.id, kind),
      character: state.character,
      onStart() {
        bag.helped += 1;
        openQuest(bag, duoRun ? 'duo-run' : 'run');
        remember(bag, district.id + (duoRun ? ':duo-help' : ':help'));
        hooks.challengeMusic?.('CHASE');
        save();
      },
      onResult(won) {
        hooks.challengeMusic?.(null);
        finishChase(won, duoRun);
      },
      onClose: returnFromActivity
    });
  }

  function playDuo() {
    const soundOn = hooks.allowSound?.();
    const audible = Boolean(soundOn && hooks.audio.snapshot().targets.sfx > 0);
    hooks.challengeMusic?.('silent');
    activity = playGouletteDuo({
      audio: hooks.audio, audible, onClose: returnFromActivity, enableSound: hooks.enablePerformanceSound
    });
  }

  function finishChase(won, duoRun) {
    if (won) {
      finishQuest(bag, duoRun ? 'duo-run' : 'run');
      if (bag.met >= 1) finishQuest(bag, 'again');
      if (!duoRun) { openQuest(bag, 'bike'); bike.shown = true; }
      remember(bag, district.id + ':chase-win');
      save();
      if (hooks.allowSound?.()) hooks.audio.blip();
      say(duoRun ? 'The drums are safe! RAMBO and BORHEN set down the kit in the courtyard.' : 'The kiosk bell rings. The paper icon was a cafe card. Hamma bows.');
    } else {
      remember(bag, district.id + ':chase-card');
      save();
      say(duoRun ? 'The patrol catches up with the drum cases. Nothing is confiscated in this cartoon world; try the route again and keep the duo together.' : 'The paper icon catches up. It was a loyalty card. Everyone laughs. Nobody is in trouble.');
    }
  }

  function hammaTalk() {
    bag.met += 1;
    if (!bag.hint) {
      bag.hint = true;
      say('A blue exclamation mark is optional. You can keep walking.');
    }
    const again = bag.quests.run === 'done';
    const text = again
      ? 'Hamma Guediri is back on this street. The permit sprite is still only a paper icon.'
      : 'Hamma Guediri notices the officer and grins. The check is an arcade permit, and his cafe card is missing.';
    const choices = [
      { label: 'Help Hamma', run: startChase },
      {
        label: 'Ask what happened',
        run() {
          bag.asked += 1;
          openQuest(bag, 'id');
          remember(bag, district.id + ':ask');
          save();
          say('The cafe card slid under the stall. It only counts inside this arcade.');
        }
      },
      {
        label: 'Keep walking',
        run() {
          bag.declined += 1;
          remember(bag, district.id + ':walk');
          save();
          say('You leave the blue mark behind. The street keeps moving.');
        }
      }
    ];
    if (bag.helped + bag.asked >= 2 && bag.quests.favor !== 'done') {
      choices.splice(2, 0, {
        label: 'One more favor',
        run() {
          bag.favor = true;
          openQuest(bag, 'favor');
          remember(bag, district.id + ':favor');
          save();
          say('Tell ' + district.ally + ' the tea is on Hamma. Then keep exploring.');
        }
      });
    }
    openPanel('Hamma Guediri', text, choices);
  }

  function officerTalk() {
    openQuest(bag, 'place');
    openPanel('Officer', 'Papers, please. In this arcade that means the street-permit stamp. Hamma was in the cafe line.', [
      {
        label: 'He is in the cafe line',
        run() {
          finishQuest(bag, 'place');
          remember(bag, district.id + ':cafe-line');
          save();
          say('The officer stamps a paper star and walks on. Wrong place, wrong time, no harm.');
        }
      },
      {
        label: 'Keep walking',
        run() {
          bag.declined += 1;
          remember(bag, district.id + ':officer-walk');
          save();
          say('You step aside. The patrol continues its loop.');
        }
      }
    ]);
  }

  function step(dt) {
    publish();
    if (disposed || activity || document.hidden || document.body.dataset.paused === 'yes' || scene.querySelector('.lcd-dialogue')) return;
    const weather = sampleClimate(performance.now(), district.id, 'tunis').weather;
    const pace = (reduced ? 0.35 : 1) * (weather === 'rain' || weather === 'heavy' ? 0.62 : weather === 'wind' ? 0.85 : 1);
    bus.x = (bus.x + 22 * dt * pace) % 360;
    let chat = 0;
    for (const body of crowd) {
      body.x += body.vx * dt * pace;
      if (body.x < 12 || body.x > 300) body.vx *= -1;
      const pose = body.kind === 'cycle' ? 'cycle' : body.vx === 0 ? 'idle' : 'walk';
      body.actor.set(pose);
      body.actor.face(body.vx || 1, 0);
      body.actor.step(reduced ? 0 : dt);
      body.talk = Math.max(0, body.talk - dt);
    }
    for (let i = 0; i < crowd.length; i += 1) {
      for (let j = i + 1; j < crowd.length; j += 1) {
        if (crowd[i].kind !== 'walk' || crowd[j].kind !== 'walk') continue;
        if (Math.hypot(crowd[i].x - crowd[j].x, crowd[i].y - crowd[j].y) < 22) {
          crowd[i].talk = 1.4;
          crowd[j].talk = 1.4;
          chat += 1;
        }
      }
    }
    if (chat) {
      for (const body of crowd) if (body.talk > 0) body.actor.set('talk');
    }
    if (hamma && hamma.mode !== 'talk') {
      const gap = officer ? Math.hypot(hamma.x - officer.x, hamma.y - officer.y) : 999;
      if (gap < 52) {
        hamma.mode = 'flee';
        hamma.vx = 78;
        hamma.actor.set('run');
      } else if (hamma.mode === 'flee' && gap > 90) {
        hamma.mode = 'wander';
        hamma.vx = 18;
      }
      hamma.x += hamma.vx * dt * pace;
      if (hamma.x > 300) {
        hamma.x = 16;
        hamma.laps += 1;
        hamma.mode = 'wander';
        hamma.vx = 18;
        if (hamma.laps >= 2) openQuest(bag, 'again');
      }
      if (hamma.x < 8) hamma.vx = Math.abs(hamma.vx);
      hamma.actor.set(hamma.mode === 'flee' ? 'run' : 'walk');
      hamma.actor.face(hamma.vx, 0);
      hamma.actor.step(reduced ? 0 : dt);
    }
    if (officer) {
      officer.x += officer.vx * dt * pace;
      if (officer.x > 290 || officer.x < 12) officer.vx *= -1;
      officer.actor.set('walk');
      officer.actor.face(officer.vx, 0);
      officer.actor.step(reduced ? 0 : dt);
    }
    bike.shown = here && bag.quests.bike === 'open';
  }

  function draw(gfx, time) {
    gfx.fillStyle = '#3D4A44';
    gfx.fillRect(bus.x - 360, 96, 36, 14);
    gfx.fillRect(bus.x, 96, 36, 14);
    gfx.fillStyle = '#8FB8D4';
    gfx.fillRect(bus.x + 4, 98, 8, 6);
    gfx.fillRect(bus.x - 356, 98, 8, 6);
    gfx.fillStyle = '#39FF14';
    gfx.fillRect(bus.x + 28, 108, 4, 2);
    for (const body of crowd) {
      gfx.fillStyle = 'rgba(16,36,22,0.16)';
      gfx.fillRect(body.x, body.y + 16, 12, 2);
      body.actor.draw(gfx, body.x - 2, body.y - 6, 1);
      if (body.kind === 'music') {
        gfx.fillStyle = '#39FF14';
        gfx.font = '12px monospace';
        gfLabel(gfx, '♪', body.x + 14, body.y - 4 + Math.sin(time / 200) * 2);
      }
      if (body.kind === 'walk' && body.vx === 0) {
        gfx.fillStyle = '#C45B3A';
        gfx.fillRect(body.x - 8, body.y + 8, 8, 4);
      }
      if (body.talk > 0) {
        gfx.fillStyle = '#F4F1EA';
        gfx.fillRect(body.x + 8, body.y - 16, 14, 8);
        gfx.fillStyle = '#454B47';
        gfx.font = '8px monospace';
        gfLabel(gfx, '…', body.x + 12, body.y - 10);
      }
    }
    if (bike.shown) {
      const cycle = createActor('npc:hamma');
      cycle.set('cycle');
      cycle.draw(gfx, bike.x, bike.y - 10, 1);
      gfx.fillStyle = '#42A5FF';
      gfx.font = 'bold 11px monospace';
      gfLabel(gfx, '!', bike.x + 12, bike.y - 16);
    }
    if (petiteSicile) {
      rambo.actor.set('idle'); borhen.actor.set('idle');
      rambo.actor.draw(gfx, rambo.x - 4, rambo.y - 14, 1.5);
      borhen.actor.draw(gfx, borhen.x - 4, borhen.y - 14, 1.5);
      drawInstrument(gfx, 'darbuka', rambo.x + 9, rambo.y + 3);
      drawInstrument(gfx, 'snare', borhen.x + 9, borhen.y + 3);
      namePlate(gfx, 'RAMBO', rambo.x + 6, rambo.y - 29);
      namePlate(gfx, 'BORHEN', borhen.x + 6, borhen.y - 29);
      gfx.fillStyle='#42A5FF'; gfx.font='bold 12px monospace'; gfLabel(gfx, '!', borhen.x+36, borhen.y-18);
    }
    if (hamma) {
      gfx.fillStyle = 'rgba(16,36,22,0.18)';
      gfx.fillRect(hamma.x, hamma.y + 14, 14, 3);
      hamma.actor.draw(gfx, hamma.x - 6, hamma.y - 14, 1.5);
      namePlate(gfx, 'Hamma', hamma.x + 6, hamma.y - 29);
      gfx.fillStyle = '#42A5FF';
      gfx.font = 'bold 12px monospace';
      gfLabel(gfx, '!', hamma.x + 32, hamma.y - 18);
    }
    if (officer) {
      officer.actor.draw(gfx, officer.x - 6, officer.y - 14, 1.5);
      namePlate(gfx, 'Officer', officer.x + 6, officer.y - 29);
    }
  }

  function hint(player) {
    if (bike.shown && near(player, bike, 28)) return "Space: Hamma's bicycle.";
    if (petiteSicile && (near(player, rambo, 38) || near(player, borhen, 38))) return 'Blue !: Space to help RAMBO & BORHEN save their drums.';
    if (hamma && near(player, hamma, 36)) {
      return bag.hint ? 'Space: talk to Hamma. The blue mark is optional.' : 'Blue ! is optional. Space talks to Hamma.';
    }
    if (officer && near(player, officer, 34)) return 'Space: the officer asks for the arcade permit.';
    if (bag.quests.id === 'open' && district.kiosk && near(player, district.kiosk, 30)) return 'Space: look under the stall.';
    return '';
  }

  function interact(player) {
    if (scene.querySelector('.lcd-dialogue')) return true;
    if (bike.shown && near(player, bike, 28)) {
      activity = rideBicycle({
        character: state.character,
        onStart: () => hooks.challengeMusic?.('BIKE'),
        onBeat: () => { if (hooks.allowSound?.()) hooks.audio.blip(); },
        onWin({ bumps }) {
          hooks.challengeMusic?.(null);
          finishQuest(bag, 'bike');
          bike.shown = false;
          remember(bag, district.id + ':bike');
          save();
          say(bumps ? "You returned Hamma's bicycle to the café." : "Clean ride! Hamma’s bicycle is back without a scratch.");
        },
        onClose: returnFromActivity
      });
      return true;
    }
    if (petiteSicile && (near(player, rambo, 38) || near(player, borhen, 38))) {
      openPanel('RAMBO & BORHEN', 'The patrol says their street performance is blocking the pavement. RAMBO plays the darbuka; BORHEN carries the snare. They need help getting the instruments safely to the courtyard before the patrol reaches them.', [
        { label: 'Help them escape with the drums', run: () => startChase('duo') },
        { label: 'Ask them to play first', run: playDuo },
        { label: 'Keep exploring', run() { say('The rhythm follows you down Petite Sicile.'); } }
      ]);
      return true;
    }
    if (hamma && near(player, hamma, 36)) {
      hamma.mode = 'talk';
      hammaTalk();
      return true;
    }
    if (officer && near(player, officer, 34)) {
      officerTalk();
      return true;
    }
    if (bag.quests.id === 'open' && district.kiosk && near(player, district.kiosk, 30)) {
      finishQuest(bag, 'id');
      if (!state.items.includes('hamma-card')) state.items.push('hamma-card');
      remember(bag, district.id + ':card');
      save();
      say('A cafe loyalty card. It is only a token in this arcade.');
      return true;
    }
    return false;
  }

  function onAlly() {
    if (!bag.favor || bag.quests.favor === 'done') return '';
    finishQuest(bag, 'favor');
    bag.favor = false;
    remember(bag, district.id + ':tea');
    save();
    return ' They already heard: the tea is on Hamma.';
  }

  publish();
  return {
    step,
    draw,
    hint,
    interact,
    onAlly,
    snapshot,
    dispose() {
      disposed = true;
      activity?.dispose();
      closePanel();
      if (window.__girviniaStreet === snapshot) delete window.__girviniaStreet;
    }
  };
}
