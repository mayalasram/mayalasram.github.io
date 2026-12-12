import {gfLabel} from '../../shared/locale/lang.mjs';
import { createActor } from '../../shared/characters/sprites.js';
import { finishQuest, openQuest, remember } from '../../shared/encounters/model.js';
import { sampleClimate } from '../../shared/render/climate.js';

const ROOMS = new Set(['trg', 'dimm']);

export function createBelgradeStreet(state) {
  const bodies = {
    ped: { x: 80, y: 150, vx: 18, actor: createActor('npc:ped-bg'), talk: 0 },
    ped2: { x: 300, y: 170, vx: -16, actor: createActor('npc:ped-bg-2'), talk: 0 },
    cycle: { x: 20, y: 200, vx: 42, actor: createActor('npc:cycle-bg') },
    music: { x: 400, y: 160, vx: 0, actor: createActor('npc:music-bg') }
  };
  const tram = { x: 0 };
  let miki = null;
  let staff = null;

  function ensure(room) {
    if (!ROOMS.has(room)) {
      miki = null;
      staff = null;
      return;
    }
    if (!miki) miki = { x: 200, y: 140, vx: 20, actor: createActor('npc:miki') };
    if (!staff) staff = { x: 60, y: 120, vx: 16, actor: createActor('npc:organizer'), role: room === 'dimm' ? 'Organizer' : 'Dispatcher' };
    staff.role = room === 'dimm' ? 'Organizer' : 'Dispatcher';
  }

  function step(dt, room) {
    ensure(room);
    const paused = document.hidden || document.body.dataset.paused === 'yes';
    if (paused) return;
    const weather = sampleClimate(performance.now(), room, 'belgrade').weather;
    const pace = weather === 'rain' || weather === 'heavy' ? 0.6 : weather === 'wind' ? 0.85 : 1;
    tram.x = (tram.x + 30 * dt * pace) % 520;
    for (const body of [bodies.ped, bodies.ped2]) {
      body.x += body.vx * dt * pace;
      if (body.x < 20 || body.x > 450) body.vx *= -1;
      body.actor.set('walk');
      body.actor.face(body.vx, 0);
      body.actor.step(dt);
      body.talk = Math.max(0, body.talk - dt);
    }
    if (Math.hypot(bodies.ped.x - bodies.ped2.x, bodies.ped.y - bodies.ped2.y) < 28) {
      bodies.ped.talk = 1.2;
      bodies.ped2.talk = 1.2;
      bodies.ped.actor.set('talk');
      bodies.ped2.actor.set('talk');
    }
    bodies.cycle.x += bodies.cycle.vx * dt * pace;
    if (bodies.cycle.x > 480) bodies.cycle.x = -20;
    bodies.cycle.actor.set('cycle');
    bodies.cycle.actor.step(dt);
    bodies.music.actor.set('idle');
    bodies.music.actor.step(dt);
    if (miki) {
      miki.x += miki.vx * dt * pace;
      if (miki.x < 40 || miki.x > 420) miki.vx *= -1;
      miki.actor.set(Math.floor(performance.now() / 900) % 6 === 0 ? 'talk' : 'walk');
      miki.actor.face(miki.vx, 0);
      miki.actor.step(dt);
    }
    if (staff) {
      staff.x += staff.vx * dt * pace;
      if (staff.x < 30 || staff.x > 440) staff.vx *= -1;
      staff.actor.set('walk');
      staff.actor.face(staff.vx, 0);
      staff.actor.step(dt);
    }
    window.__girviniaStreet = () => ({
      room,
      miki: miki ? { x: Math.round(miki.x), y: miki.y, pose: miki.actor.pose() } : null,
      staff: staff ? staff.role : '',
      quests: { ...(state.urban && state.urban.quests) }
    });
  }

  function draw(g, time) {
    g.fillStyle = '#777D77';
    g.fillRect(tram.x - 520, 188, 48, 16);
    g.fillRect(tram.x, 188, 48, 16);
    g.fillStyle = '#39FF14';
    g.fillRect(tram.x + 8, 192, 10, 6);
    g.fillRect(tram.x - 512, 192, 10, 6);
    for (const body of [bodies.ped, bodies.ped2, bodies.cycle, bodies.music]) {
      body.actor.draw(g, body.x - 8, body.y - 28, 1.2);
      if (body === bodies.music) {
        g.fillStyle = '#39FF14';
        g.font = '12px monospace';
        gfLabel(g, '♪', body.x + 10, body.y - 36 + Math.sin(time / 200) * 2);
      }
      if (body.talk > 0) {
        g.fillStyle = '#F4F1EA';
        g.fillRect(body.x, body.y - 48, 16, 8);
      }
    }
    if (miki) {
      miki.actor.draw(g, miki.x - 8, miki.y - 28, 1.4);
      g.fillStyle = '#102416';
      g.font = '10px monospace';
      gfLabel(g, 'Miki', miki.x - 8, miki.y - 36);
      g.fillStyle = '#42A5FF';
      g.font = 'bold 12px monospace';
      gfLabel(g, '!', miki.x + 16, miki.y - 40);
    }
    if (staff) {
      staff.actor.draw(g, staff.x - 8, staff.y - 28, 1.3);
      g.fillStyle = '#D0D2CC';
      g.font = '9px monospace';
      gfLabel(g, staff.role, staff.x - 16, staff.y - 34);
    }
  }

  function interact(x, y, room) {
    ensure(room);
    const bag = state.urban;
    if (miki && Math.hypot(x - miki.x, y - miki.y) < 36) {
      miki.actor.set('talk');
      return {
        id: 'npc:miki',
        title: 'Miki',
        text: 'Provisional character, not yet approved. Miki is late, the record case is open, and the tram already left.',
        choices: [
          {
            label: 'Help carry the crate',
            apply() {
              bag.helped += 1;
              bag.met += 1;
              openQuest(bag, 'late');
              finishQuest(bag, 'late');
              openQuest(bag, 'check');
              remember(bag, room + ':crate');
              return 'You carry the crate to the door. The soundcheck can start whenever the record turns up.';
            }
          },
          {
            label: 'Ask what happened',
            apply() {
              bag.asked += 1;
              bag.met += 1;
              openQuest(bag, 'record');
              openQuest(bag, 'tram');
              remember(bag, room + ':ask');
              return 'The record slipped under a bench. The tram did not wait. Both are arcade errands.';
            }
          },
          ...(bag.quests.record === 'open' ? [{
            label: 'Find the lost record',
            play: 'record'
          }] : []),
          {
            label: 'Keep walking',
            apply() {
              bag.declined += 1;
              remember(bag, room + ':walk');
              return 'You leave the blue mark. The square keeps its own pace.';
            }
          }
        ]
      };
    }
    if (staff && Math.hypot(x - staff.x, y - staff.y) < 34) {
      staff.actor.set('talk');
      const bench = bag.quests.record === 'open';
      return {
        id: 'npc:organizer',
        title: staff.role,
        text: staff.role === 'Organizer'
          ? 'The organizer taps a shoe. The booth is ready. The DJ is not.'
          : 'The dispatcher rings a bell. The next tram is a loop on this screen, not a timetable.',
        choices: [
          {
            label: bench ? 'Find the lost record' : 'Ask what happened',
            play: bench ? 'record' : undefined,
            apply() {
              bag.met += 1;
              openQuest(bag, 'tram');
              finishQuest(bag, 'tram');
              if (bag.quests.check === 'open') finishQuest(bag, 'check');
              remember(bag, room + ':staff');
              return 'The dispatcher shrugs. The cartoon tram comes around again.';
            }
          },
          {
            label: 'Keep walking',
            apply() {
              bag.declined += 1;
              remember(bag, room + ':staff-walk');
              return 'You stay out of the doorway.';
            }
          }
        ]
      };
    }
    return null;
  }

  function hint(x, y) {
    if (miki && Math.hypot(x - miki.x, y - miki.y) < 48) return 'Space or Enter: Miki is late. The blue mark is optional.';
    if (staff && Math.hypot(x - staff.x, y - staff.y) < 48) return 'Space or Enter: ' + staff.role.toLowerCase() + '.';
    return '';
  }

  return { step, draw, interact, hint };
}
