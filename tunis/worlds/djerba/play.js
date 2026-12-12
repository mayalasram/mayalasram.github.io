import {brief} from '../../../shared/shell/brief.mjs';
import {gfLabel} from '../../../shared/locale/lang.mjs?v=tape1';
import {islandGuest} from '../../../shared/characters/cxstello.js?v=locker1';
import {placeCard} from '../../../shared/places/card.js?v=locker1';
import {chatter} from '../../../shared/audio/chatter.mjs';
import {flowerShop} from '../../../shared/places/art.js?v=locker1';
function islandCard(id,open=false){
  return placeCard('djerba',locations.places.find(p=>p.id===id),open);
}
import {vignette} from '../../../shared/render/vignettes.js';
import { openWeddingBouquet } from './wedding.js?v=flow1';
import { openPottery } from './pottery.js?v=flow1';
import { openMapRun } from '../../../shared/encounters/map-run.js?v=flow1';
import locations from './locations.json?v=locker1' with { type: 'json' };
import references from '../../data/references.json' with { type: 'json' };
import { speechBubble } from '../../../assets/speech.js';
import { ORDERS, TERRACE_BEATS, ensureDjerba, judgeTap, orderMatches, project, remember, terraceBeat } from './logic.js';


function button(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function paragraph(text) {
  const el = document.createElement('p');
  el.textContent = text;
  return el;
}

function dialogue(scene, speaker, lines, actions, voice) {
  const box = document.createElement('div');
  box.className = 'lcd-dialogue';
  box.tabIndex = -1;
  const name = document.createElement('p');
  name.className = 'lcd-name';
  name.textContent = speaker;
  const body = document.createElement('p');
  body.setAttribute('aria-live', 'polite');
  let index = 0;
  let timer = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal() {
    const full = lines[index];
    voice?.play('nour', full);
    if (reduced) {
      body.textContent = full;
      return;
    }
    let n = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      n += 1;
      body.textContent = full.slice(0, n);
      if (n >= full.length) clearInterval(timer);
    }, 18);
  }
  function advance() {
    const full = lines[index];
    if (body.textContent !== full) {
      clearInterval(timer);
      body.textContent = full;
      return;
    }
    if (index < lines.length - 1) {
      index += 1;
      next.textContent = index < lines.length - 1 ? 'Next' : 'Close';
      reveal();
      return;
    }
    clearInterval(timer);
    window.removeEventListener('keydown', onKey);
    voice?.stop();
    box.remove();
  }
  const next = button('Next', advance);
  function onKey(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target && event.target.tagName === 'BUTTON') return;
    event.preventDefault();
    advance();
  }
  window.addEventListener('keydown', onKey);
  reveal();
  box.append(name, body, next, ...actions);
  scene.append(box);
  box.scrollIntoView({ block: 'center' });
  return box;
}

function drawIsland(canvas, state) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#7f9c98';
  g.fillRect(0, 0, 480, 270);
  g.fillStyle = '#d8c7a2';
  g.beginPath();
  g.ellipse(250, 130, 170, 90, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#626862';
  g.stroke();
  g.fillStyle = '#7EBB89';
  for (let i = 0; i < 8; i += 1) g.fillRect(80 + i * 28, 70 + (i % 3) * 18, 4, 10);
  const bag = ensureDjerba(state);
  for (const place of locations.places) {
    const spot = project(place.lat, place.lon, locations.bounds, 480, 270);
    const flower = place.id === 'bourgo';
    const note = place.id === 'sidi-mahrez' && bag.flags.terrace;
    g.fillStyle = flower ? '#F49BC2' : (place.kind === 'gate' ? '#A9DDB0' : '#454B47');
    if (flower) {
      g.beginPath();
      g.arc(spot.x, spot.y, 6, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#F49BC2';
      g.stroke();
    } else g.fillRect(spot.x - 4, spot.y - 4, 8, 8);
    if (note) {
      g.fillStyle = '#39FF14';
      g.font = '12px monospace';
      gfLabel(g, '♪', spot.x + 8, spot.y);
    }
    g.fillStyle = '#303934';
    g.font = '10px monospace';
    if(place.shops){
      g.fillStyle='#263b31';
      g.fillRect(307,124,146,17);
      g.fillStyle='#fff0cf';
      gfLabel(g, place.name+' · '+place.shops[0].name,312,136);
      g.fillStyle='#32C96A';
      g.fillRect(spot.x-4,spot.y-4,8,8);
    }else gfLabel(g, place.name, spot.x + 8, spot.y - 6);
  }
}

function drawShop(canvas, frame) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  flowerShop(g,frame);
  g.fillStyle = '#454B47';
  g.fillRect(360, 78, 28, 54);
  g.fillStyle = '#C6BA9E';
  g.fillRect(366, 64, 16, 16);
  g.fillStyle = '#303934';
  g.fillRect(370, 68, 3, 3);
  g.fillRect(378, 68, 3, 3);
  g.fillStyle = '#F49BC2';
  g.fillRect(372, 76, 8, 3);
  g.fillStyle = '#8a5a3a';
  g.fillRect(348, 132, 52, 10);
  speechBubble(g, 300, 36, 'Ćao');
}

const ISLAND_RUNS = {
  airport: { title: 'Arrival tags', token: 'luggage tags', color: '#6B99BE', seconds: 45 },
  mellita: { title: 'Orchard baskets', token: 'olives', color: '#80A866', seconds: 42, reverse: true },
  houmt: { title: 'Market courier', token: 'market orders', color: '#BF743D', seconds: 36 },
  midoun: { title: 'The spice round', token: 'spice parcels', color: '#B46959', seconds: 34, reverse: true },
  temlel: { title: 'The village post', token: 'postcards', color: '#D482A9', seconds: 41 },
  tezdaine: { title: 'Garden water round', token: 'water jars', color: '#46AEB1', seconds: 40, reverse: true },
  aghir: { title: 'Boardwalk flags', token: 'beach flags', color: '#6F96CC', seconds: 33 },
  ajim: { title: 'Ferry dispatch', token: 'boarding passes', color: '#529BB0', seconds: 38 },
  kantara: { title: 'Causeway signals', token: 'signal lamps', color: '#AF785E', seconds: 36, reverse: true }
};

import {encounter} from '../../guests/room.mjs?v=tape1';
import {scene as guestScene} from '../../guests/art.mjs?v=duet2';
export function mountDjerba(scene, state, hooks) {
  const bag = ensureDjerba(state);
  let orderIndex = bag.orders || 0;
  const cleanups = [];

  function home() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Djerba';
    const note = paragraph('A compressed island. Distances are shorter than the real roads. Real places are labelled. The terrace story is fictional.');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;
    canvas.setAttribute('aria-label', 'Djerba island map. Tap a marker or use the destination buttons.');
    scene.append(title, note, canvas);
    drawIsland(canvas, state);
    const row = document.createElement('div');
    row.className = 'controls';
    scene.append(row);
    function terrace() {
      if (!bag.flags.terrace) {
        remember(state, 'The terrace opens after the bouquet is delivered.');
        hooks.save();
        const feedback = scene.querySelector('[role="status"]');
        feedback.textContent = 'Deliver the bouquet to open the terrace.';
        return;
      }
      sunset();
    }

    const actions = { bourgo: shop, erriadh: murals, guellala, 'sidi-mahrez': terrace };
    for (const place of locations.places) {
      const label = place.id === 'bourgo' ? 'Hands & Plants'
        : place.id === 'sidi-mahrez' ? (bag.flags.terrace ? 'Tourist terrace' : 'Tourist terrace (locked)')
          : place.id === 'ajim' ? 'Ajim ferry' : place.name;
      row.append(button(label, actions[place.id] || (() => visit(place))));
      for(const store of place.shops||[])row.append(button((state.items.includes('bamboo-swatch')?'🔓 ✓ ':'🔓 ')+store.name+' · '+place.name,()=>showShop(place,store)));
    }
    canvas.addEventListener('click', (event) => {
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
      const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
      let nearest = null;
      let distance = 16;
      for (const place of locations.places) {
        const spot = project(place.lat, place.lon, locations.bounds, canvas.width, canvas.height);
        if(place.shops && x>=307 && x<453 && y>=124 && y<141)return showShop(place,place.shops[0]);
        const gap = Math.hypot(x - spot.x, y - spot.y);
        if (gap < distance) { distance = gap; nearest = place; }
      }
      if (nearest) (actions[nearest.id] || (() => visit(nearest)))();
    });

    const feedback = paragraph('');
    feedback.setAttribute('role', 'status');
    scene.append(feedback);
    row.append(
      button('Journal', journal),
      button('Mainland map', hooks.showMap)
    );
  }

  function showShop(place,store){
    const title=document.createElement('h2');
    title.textContent=store.name;
    const canvas=document.createElement('canvas');
    canvas.width=480;
    canvas.height=200;
    canvas.setAttribute('aria-label','Imagined furniture showroom with woven chairs, a low table and hanging lights.');
    const gigi=encounter('gigi',{state,save:hooks.save,volume:hooks.volume});
    const draw=guestScene(canvas,'gigi');
    draw(0,'talk');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer;
    function greet(){
      if(!canvas.isConnected)return;
      if(!document.hidden&&!document.querySelector('dialog[open]'))draw(performance.now(),'talk');
      timer=setTimeout(greet,210);
    }
    if(!reduce){timer=setTimeout(greet,210);cleanups.push(()=>clearTimeout(timer))}
    if(hooks.volume?.())chatter('gigi','Ahla bik! Coté Bamboo!',hooks.volume());
    const back=button('Back to '+place.name,()=>visit(place));
    scene.replaceChildren(title,canvas,paragraph('Gigi · Ahla bik! Welcome to Coté Bamboo. Help me arrange the showroom?'),gigi,paragraph('Imagined showroom · '+place.name),placeCard('djerba',store,true),back,button('Island map',home));
    islandGuest(scene);
    gigi.focus();
  }

  function visit(place) {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = place.name;
    const run = ISLAND_RUNS[place.id];
    const cleared = paragraph(bag.quests[place.id] === 'done' ? 'Route stamped in your journal.' : '');
    const play = button(run.title, () => openMapRun({
      ...run, character: state.character, patrol: false, sound: () => {
        if (hooks.allowSound?.()) hooks.audio.blip();
      },
      onWin() {
        bag.quests[place.id] = 'done';
        remember(state, place.name + ' · ' + run.title + ' completed.');
        hooks.save();
        cleared.textContent = 'Route stamped in your journal.';
      },
      onClose: () => play.focus()
    }));
    scene.append(title, paragraph(place.note), cleared, play, button('Island map', home));
    for(const store of place.shops||[])scene.append(button('Enter '+store.name,()=>showShop(place,store)));
    scene.append(islandCard(place.id));
    islandGuest(scene);
    if (place.kind === 'gate') scene.append(button('Mainland map', hooks.showMap));
    play.focus();
  }

  function guellala() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Guellala';
    const stamp = paragraph(bag.quests.guellala === 'done' ? 'Guellala stamp collected.' : 'The potter left a wheel ready for you.');
    const play = button('Shape a pot', () => openPottery({
      onWin() {
        bag.quests.guellala = 'done';
        remember(state, 'Guellala · finished a pot for the kiln.');
        hooks.save();
        stamp.textContent = 'Guellala stamp collected.';
      },
      onClose: () => play.focus()
    }));
    scene.append(title, stamp, play, button('Island map', home));
    scene.append(islandCard('guellala'));
    islandGuest(scene);
    play.focus();
  }

  function shop() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Hands & Plants';
    const real = paragraph('Real shop: Hands and Plants, Bourgo Mall, Midoun. The person at the counter is fictional. Her name here is Nour. This is not a portrait of the florist.');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 200;
    canvas.setAttribute('aria-label', 'Pixel flower stand with pots, paper, ribbon, and a florist.');
    let frame = 0;
    let raf = 0;
    const loop = () => {
      frame += 1;
      drawShop(canvas, Math.floor(frame / 20));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    cleanups.push(() => cancelAnimationFrame(raf));
    const row = document.createElement('div');
    row.className = 'controls';
    row.append(
      button('Talk to Nour', () => talkNour()),
      button(orderIndex >= ORDERS.length ? 'Arrangements complete' : 'Make a bouquet', () => petals()),
      button(bag.bouquet > 0 ? 'Deliver by bicycle' : 'Delivery locked', () => {
        if (bag.bouquet < 1) {
          remember(state, 'Finish a bouquet before the delivery.');
          hooks.save();
          return;
        }
        delivery();
      }),
      button('Wedding bouquet challenge', () => openWeddingBouquet({
        orderIndex,
        voice: hooks.voice,
        onFinish(choice) {
          bag.quests.wedding = choice;
          remember(state, 'Wedding bouquet · ' + ({ discount: 'repeat customer won', double: 'charged double', free: 'gifted the bouquet' })[choice] + '.');
          hooks.save();
        },
        onClose: () => [...row.querySelectorAll('button')].find((button) => ['Wedding bouquet challenge','Défi du bouquet de mariage'].includes(button.textContent))?.focus()
      })),
      button('Island map', home)
    );
    scene.append(title, real, canvas, row);
    scene.append(islandCard('bourgo',true));
    islandGuest(scene);
  }

  function talkNour() {
    const order = ORDERS[Math.min(orderIndex, ORDERS.length - 1)];
    remember(state, 'Nour: ' + order.words);
    remember(state, order.fact);
    hooks.save();
    dialogue(scene, 'Nour', [
      'Ennawar ybi3 fennawar?',
      'Ćao. I am Nour. I work this counter in the story.',
      'The real shop is Hands and Plants. I am not a picture of the person who runs it.',
      order.words + ' I wrote it in your journal.'
    ], [], hooks.voice);
  }

  function petals() {
  brief('Read the order in your journal. Choose the flower, leaves, wrapping and ribbon, then check the bouquet.',()=>beginPetals());
}
function beginPetals() {
    if (orderIndex >= ORDERS.length) return;
    const order = ORDERS[orderIndex];
    const pick = { flower: '', foliage: '', wrap: '', ribbon: '' };
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'DJ01 — Hands & Petals';
    const say = paragraph('Order ' + (orderIndex + 1) + ' of 3. The words are in the journal. The buttons name every colour.');
    const chosen = paragraph('Nothing chosen yet.');
    function refresh() {
      chosen.textContent = `Flower ${pick.flower || '—'}, foliage ${pick.foliage || '—'}, wrap ${pick.wrap || '—'}, ribbon ${pick.ribbon || '—'}.`;
    }
    const groups = [
      ['flower', ['jasmine', 'rose', 'bougainvillea']],
      ['foliage', ['olive', 'rosemary']],
      ['wrap', ['paper', 'cloth']],
      ['ribbon', ['mint', 'pink', 'gold']]
    ];
    const row = document.createElement('div');
    row.className = 'controls';
    for (const [key, values] of groups) {
      for (const value of values) {
        row.append(button(value, () => {
          pick[key] = value;
          refresh();
          hooks.audio.blip();
        }));
      }
    }
    const check = button('Check the bouquet', () => {
      if (!orderMatches(order, pick)) {
        say.textContent = 'Not this one. Read Nour’s note in the journal.';
        return;
      }
      check.disabled = true;
      orderIndex += 1;
      bag.orders = orderIndex;
      bag.bouquet += 1;
      bag.quests.DJ01 = orderIndex >= ORDERS.length ? 'done' : 'active';
      if (!state.items.includes('dj-bouquet')) state.items.push('dj-bouquet');
      remember(state, 'Bouquet finished: ' + order.words);
      hooks.save();
      say.textContent = 'The bouquet is in the bag. Return to the shop to continue.';
      if (orderIndex >= ORDERS.length) {
        bag.flags.dj01 = true;
        remember(state, 'DJ02 is open. Ride from Bourgo Mall toward Sidi Mahrez.');
        hooks.save();
      }
    });
    row.append(check, button('Hint', () => {
      say.textContent = 'The journal has the four words. This screen will not repeat them.';
    }), button('Back to the shop', shop));
    scene.append(title, say, chosen, row);
  }

  function delivery() {
  brief('Ride to the right edge. Change lanes to protect the bouquet and unlock the terrace.',()=>beginDelivery());
}
function beginDelivery() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'DJ02 — Bloom Delivery';
    const say = paragraph('Ride to the right edge. There is no clock. Untimed mode slows the road.');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 180;
    canvas.tabIndex = 0;
    const row = document.createElement('div');
    row.className = 'controls';
    let untimed = false;
    let raf = 0;
    let x = 30;
    let lane = 0;
    let condition = 3;
    let checkpoint = 30;
    let hurt = 0;
    const rocks = [{ x: 160, lane: 0 }, { x: 280, lane: 1 }, { x: 390, lane: 0 }];
    let coins = [{ x: 220, lane: 1 }];
    let last = 0;
    const keys = new Set();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      hurt = Math.max(0, hurt - dt);
      if (keys.has('u')) lane = 0;
      if (keys.has('d')) lane = 1;
      const speed = (untimed ? 70 : 120) * dt;
      if (keys.has('r')) x += speed;
      if (keys.has('l')) x -= speed;
      x = Math.max(16, Math.min(460, x));
      const g = canvas.getContext('2d');
      g.fillStyle = '#d8c7a2';
      g.fillRect(0, 0, 480, 180);
      g.fillStyle = '#9aa79c';
      g.fillRect(0, 70, 480, 36);
      g.fillRect(0, 120, 480, 36);
      g.fillStyle = '#7f9c98';
      g.fillRect(0, 0, 480, 28);
      rocks.forEach((rock) => {
        const y = rock.lane === 0 ? 78 : 128;
        g.fillStyle = '#626862';
        g.fillRect(rock.x, y, 18, 16);
        if (hurt <= 0 && lane === rock.lane && Math.abs(x - rock.x) < 16) {
          hurt = 0.7;
          condition -= 1;
          hooks.audio.blip();
          if (condition <= 0) {
            condition = 3;
            x = checkpoint;
            lane = 0;
            say.textContent = 'The bouquet was crushed. Checkpoint restored. The story is still here.';
          }
        }
      });
      coins = coins.filter((coin) => {
        const y = coin.lane === 0 ? 80 : 130;
        g.fillStyle = '#e6c36a';
        g.fillRect(coin.x, y, 8, 8);
        if (lane === coin.lane && Math.abs(x - coin.x) < 12) {
          condition = Math.min(3, condition + 1);
          return false;
        }
        return true;
      });
      if (x > 240) checkpoint = 240;
      const py = lane === 0 ? 78 : 128;
      g.fillStyle = '#A9DDB0';
      g.fillRect(x, py, 18, 12);
      g.fillStyle = '#F49BC2';
      g.fillRect(x + 6, py - 8, 8, 8);
      g.fillStyle = '#303934';
      g.font = '12px monospace';
      gfLabel(g, 'Bouquet ' + condition + '/3', 8, 16);
      if (x >= 450) {
        cancelAnimationFrame(raf);
        bag.flags.terrace = true;
        bag.flags.dj02 = true;
        bag.quests.DJ02 = 'done';
        bag.bouquet = Math.max(0, bag.bouquet - 1);
        if (!state.items.includes('dj-extra-flower')) state.items.push('dj-extra-flower');
        remember(state, 'The terrace is open. One flower is still in the basket.');
        hooks.save();
        echoChoice();
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    const onKey = (event) => {
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keys.add('r');
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keys.add('l');
      if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'z' || event.key === 'Z') keys.add('u');
      if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') keys.add('d');
      if (event.key === 'q' || event.key === 'Q') keys.add('l');
    };
    const up = (event) => {
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keys.delete('r');
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A' || event.key === 'q' || event.key === 'Q') keys.delete('l');
      if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W' || event.key === 'z' || event.key === 'Z') keys.delete('u');
      if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') keys.delete('d');
    };
    const dropKeys = () => keys.clear();
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', dropKeys);
    cleanups.push(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', dropKeys);
    });
    row.append(
      button('Left', () => { keys.add('l'); setTimeout(() => keys.delete('l'), 180); }),
      button('Right', () => { keys.add('r'); setTimeout(() => keys.delete('r'), 400); }),
      button('Upper lane', () => { keys.add('u'); keys.delete('d'); }),
      button('Lower lane', () => { keys.add('d'); keys.delete('u'); }),
      button('Untimed mode', () => { untimed = !untimed; say.textContent = untimed ? 'Untimed: the road is slower.' : 'The road is back to its usual pace. Still no clock.'; }),
      button('Leave', () => { cancelAnimationFrame(raf); shop(); })
    );
    scene.append(title, say, canvas, row);
    canvas.focus();
    raf = requestAnimationFrame(frame);
  }

  function echoChoice() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Flowers Without a Name';
    scene.append(title, vignette('flower'), paragraph('One flower is left. This does not decide an ending.'));
    const row = document.createElement('div');
    row.className = 'controls';
    row.append(
      button('Keep the flower', () => {
        bag.echo = 'kept';
        remember(state, 'Echo: the spare flower stays in the bag.');
        hooks.save();
        home();
      }),
      button('Offer it to Nour', () => {
        bag.echo = 'offered-nour';
        remember(state, 'Echo: the spare flower was offered to Nour. She has not answered.');
        hooks.save();
        home();
      })
    );
    scene.append(row);
  }

  function sunset() {
  brief('Start the set. Tap on mint beats and leave grey beats silent.',()=>beginSunset());
}
function beginSunset() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'DJ03 — Sunset Sessions';
    const say = paragraph('A fictional terrace near Sidi Mahrez. The bouquet is on a table. The person at the decks is not a real artist, and this is not a real concert.');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 140;
    canvas.dataset.beat = '-1';
    canvas.dataset.accent = '0';
    const BEAT = 480;
    let started = false;
    let t0 = 0;
    let hits = [];
    let missed = false;
    let lastBeat = -1;
    let raf = 0;
    function drawBar(index) {
      const g = canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#303934';
      g.fillRect(0, 0, 480, 140);
      g.fillStyle = '#7f9c98';
      g.fillRect(0, 96, 480, 44);
      g.fillStyle = '#C6BA9E';
      g.fillRect(300, 70, 36, 28);
      g.fillStyle = '#454B47';
      g.fillRect(308, 48, 16, 24);
      g.fillStyle = '#A9DDB0';
      g.fillRect(360, 78, 28, 18);
      TERRACE_BEATS.forEach((accent, i) => {
        const x = 24 + i * 52;
        g.fillStyle = accent ? '#39FF14' : '#626862';
        g.fillRect(x, 24, 36, 28);
        if (i === index) {
          g.strokeStyle = '#F49BC2';
          g.strokeRect(x - 2, 22, 40, 32);
        }
      });
    }
    function finishBar() {
      cancelAnimationFrame(raf);
      started = false;
      const needed = TERRACE_BEATS.filter((beat) => beat === 1).length;
      if (!missed && hits.length >= needed) {
        bag.flags.dj03 = true;
        bag.quests.DJ03 = 'done';
        remember(state, 'Sunset Sessions: the bar was played. The terrace DJ is fictional.');
        hooks.save();
        say.textContent = 'The set is ready. The radio can open a real artist. She did not play this terrace.';
        return;
      }
      hits = [];
      missed = false;
      lastBeat = -1;
      canvas.dataset.beat = '-1';
      say.textContent = 'The bar starts again. Tap on the mint cells. Leave the grey ones.';
      drawBar(-1);
    }
    function frame(now) {
      const beat = terraceBeat(now - t0, BEAT);
      canvas.dataset.beat = String(beat.index);
      canvas.dataset.accent = beat.accent ? '1' : '0';
      if (beat.index !== lastBeat) {
        lastBeat = beat.index;
        if (beat.accent) hooks.audio.blip();
        if (!beat.done && beat.accent === false && beat.index >= 0 && !hits.includes(beat.index) && TERRACE_BEATS[beat.index] === 1) {
          /* accent still open */
        }
      }
      drawBar(beat.done ? -1 : beat.index);
      if (beat.done) {
        const needed = TERRACE_BEATS.filter((mark) => mark === 1).length;
        const missedAccent = TERRACE_BEATS.some((mark, i) => mark === 1 && !hits.includes(i));
        if (missedAccent) missed = true;
        finishBar();
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    const row = document.createElement('div');
    row.className = 'controls';
    row.append(
      button('Start the set', () => {
        if (started) return;
        hooks.audio.unlock();
        started = true;
        missed = false;
        hits = [];
        lastBeat = -1;
        t0 = performance.now();
        say.textContent = 'Tap while the playhead is on a mint cell.';
        raf = requestAnimationFrame(frame);
      }),
      button('Hit', () => {
        if (!started) {
          say.textContent = 'Start the set first. The clock does not run until you do.';
          return;
        }
        const beat = terraceBeat(performance.now() - t0, BEAT);
        const result = judgeTap(beat.index, hits);
        if (result === 'good') hits.push(beat.index);
        else if (result === 'rest') missed = true;
      }),
      button('Open the radio', () => hooks.openRadio()),
      button('Island map', () => {
        cancelAnimationFrame(raf);
        home();
      })
    );
    scene.append(title, say, canvas, row);
    scene.append(islandCard('sidi-mahrez'));
    islandGuest(scene);
    drawBar(-1);
    cleanups.push(() => cancelAnimationFrame(raf));
  }

  function murals() {
  brief('Listen to or photograph three walls to complete the journal.',()=>beginMurals());
}
function beginMurals() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Erriadh';
    scene.append(title, paragraph('Djerbahood is a real place. These three walls are invented for the game. They are not copies of the street paintings.'));
    scene.append(islandCard('erriadh'));
    islandGuest(scene);
    const row = document.createElement('div');
    row.className = 'controls';
    ['blue door', 'olive branch', 'pink heart'].forEach((fragment) => {
      row.append(button(state.character === 'Zoufreya' ? 'Hear ' + fragment : 'Photograph ' + fragment, () => {
        const id = 'mural-' + fragment;
        bag.flags[id] = true;
        remember(state, (state.character === 'Zoufreya' ? 'Heard: ' : 'Photograph: ') + fragment + '.');
        const done = ['blue door', 'olive branch', 'pink heart'].every((name) => bag.flags['mural-' + name]);
        if (done) {
          bag.flags.dj04 = true;
          bag.quests.DJ04 = 'done';
          remember(state, 'The three invented walls are in the journal.');
        }
        hooks.save();
        hooks.audio.blip();
      }));
    });
    row.append(button('Island map', home));
    scene.append(row);
  }

  function journal() {
    scene.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = 'Djerba journal';
    scene.append(title);
    const lines = bag.journal.length ? bag.journal : ['No notes yet.'];
    lines.forEach((line) => scene.append(paragraph(line)));
    const found = references.entries.filter((entry) => bag.passport.includes(entry.id));
    if (!found.length) scene.append(paragraph('Music Passport: no artist discovered yet.'));
    found.forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'artist-card';
      const label = document.createElement('p');
      label.className = 'real-label';
      label.textContent = 'Public profile. Not a partnership.';
      const name = document.createElement('p');
      name.textContent = entry.displayName + '. ' + (entry.card || '');
      card.append(label, name);
      if (entry.referenceType === 'artist') card.append(button('Open the radio', () => hooks.openRadio()));
      scene.append(card);
    });
    scene.append(button('Island map', home));
  }

  home();
  return () => cleanups.forEach((fn) => fn());
}
