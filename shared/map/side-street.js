import {glide} from './glide.js';
import {badge} from '../walk/network.js?v=crate1';
import {stopsFor} from './overview.js?v=crate1';
import {gfLabel} from '../locale/lang.mjs';
import {panorama} from '../render/district-art.js';
import { playerMarker } from '../characters/visibility.js';
import { createActor } from '../characters/sprites.js?v=field1';
import { cityRoutes } from './city-routes.js';
import { drawDistrict } from './side-street-scenery.js';

const THEMES = {
  tunis: { sky: '#C9D7CE', road: '#777D77', door: '#FF69B4' },
  belgrade: { sky: '#C5CED6', road: '#626862', door: '#42A5FF' }
};

export function mountSideStreet(canvas, options) {
  const theme = THEMES[options.theme];
  const route = cityRoutes[options.theme];
  const places = options.places.map((place) => ({ ...place, x: route.places[place.id] }));
  const world = Math.max(...places.map((place) => place.x)) + 180;
  const actor = createActor(options.actorId || 'npc:walker', true);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const walkers = [createActor('npc:walker-a'), createActor('npc:walker-b')];
  const g = canvas.getContext('2d');
  const ground = canvas.height - 32;
  const pointer = new Map();
  let x = (places.find((place) => place.id === options.startId) || places[0]).x;
  let axis = 0,velocity=0;
  // Fill the gaps between the seven original mission entrances with
  // walkable streets. Keep the original story coordinates and scenery.
  const extras=stopsFor(options.theme,options.places).filter(p=>p.walk);
  const lineStops=[...places,...extras];
  const ordered=[...places].sort((a,b)=>a.x-b.x);
  const anchors=stopsFor(options.theme,options.places).filter(p=>!p.walk);
  for(const p of extras){
   const anchor=ordered.reduce((best,q)=>{
    const a=anchors.find(s=>s.id===q.id);
    const d=a?Math.hypot(a.x-p.x,a.y-p.y):Infinity;
    return d<best.d?{d,q}:best;
   },{d:Infinity,q:ordered[0]}).q;
   p.anchor=anchor.id;
  }
  let raf = 0;
  let last = 0;
  let clock = 0;
  let stopped = false;
  let location = '';
  let enterButton;
  const stopGlide=glide(canvas,a=>{axis=a},true);
  g.imageSmoothingEnabled = false;

  function camera() {
    return Math.max(0, Math.min(world - canvas.width, x - canvas.width / 2));
  }

  function nearby(position, range) {
    let best = null;
    for (const place of places) {
      const distance = Math.abs(position - place.x);
      if (distance <= range && (!best || distance < best.distance)) best = { ...place, distance };
    }
    return best;
  }

  function nearest() { return nearby(x, 40); }

  function placeAt(event) {
    const rect = canvas.getBoundingClientRect();
    const localX = (event.clientX - rect.left) * canvas.width / rect.width;
    const localY = (event.clientY - rect.top) * canvas.height / rect.height;
    return localY >= ground - 54 ? nearby(localX + camera(), 30) : null;
  }

  function controls(enter) {
    const row = document.createElement('div');
    row.className = 'controls map-walk-controls';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'City map movement');
    for (const [label, value] of [['Walk left', -1], ['Walk right', 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.className = 'glide-key';
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        pointer.set(event.pointerId, value);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, (event) => pointer.delete(event.pointerId));
      }
      button.addEventListener('click', (event) => {
        if (event.detail === 0) move(value * 18);
      });
      row.append(button);
    }
    enterButton = document.createElement('button');
    enterButton.type = 'button';
    enterButton.textContent = 'Enter nearby place';
    enterButton.addEventListener('click', enter);
    row.append(enterButton);
    const select=document.createElement('select');
    select.setAttribute('aria-label','All streets');
    select.style.maxWidth='100%';
    select.add(new Option('All streets',''));
    for(const p of lineStops)select.add(new Option(p.label,p.id));
    select.onchange=()=>{
     const p=lineStops.find(q=>q.id===select.value);
     if(!p)return;
     x=route.places[p.anchor||p.id];velocity=0;
     if(p.walk)options.openStreet?.(p.street);
     select.value='';canvas.focus({preventScroll:true});
    };
    row.append(select);
    return row;
  }

  function move(distance) { x = Math.max(24, Math.min(world - 24, x + distance)); }
  function resetInput() { axis = 0; pointer.clear(); }

  function draw(dt, walking) {
    const cam = camera();
    g.fillStyle = theme.sky;
    g.fillRect(0, 0, canvas.width, ground);
    panorama(g,options.theme);
    for (const [index, section] of route.sections.entries()) {
      const right = route.sections[index + 1]?.x ?? world;
      if (right < cam || section.x > cam + canvas.width) continue;
      drawDistrict(g, section, section.x - cam, right - section.x, ground, clock);
    }
    g.fillStyle = theme.road;
    g.fillRect(0, ground, canvas.width, canvas.height - ground);
    g.fillStyle = '#D0D2CC';
    for (let dash = -(cam % 24); dash < canvas.width; dash += 24) g.fillRect(dash, ground + 19, 12, 2);

    const here = nearest();
    for (const place of places) {
      const left = Math.round(place.x - cam);
      if (left < -85 || left > canvas.width + 85) continue;
      g.fillStyle = here?.id === place.id ? '#00FF68' : theme.door;
      g.fillRect(left - 8, ground - 34, 16, 34);
      g.fillStyle = '#102416';
      g.fillRect(left - 4, ground - 29, 8, 29);
      g.font = '10px monospace';
      const labelWidth = Math.ceil(g.measureText(place.label).width);
      g.fillStyle = '#F4F1EA';
      g.fillRect(left - labelWidth / 2 - 4, ground - 49, labelWidth + 8, 13);
      g.fillStyle = '#102416';
      gfLabel(g, place.label, left - labelWidth / 2, ground - 39);
      badge(g,left-35,ground-30,place.mark==='done');
      if (place.mark==='side') {
        g.fillStyle = place.mark === 'done' ? '#00FF68' : '#42A5FF';
        g.fillRect(left + 10, ground - 35, 5, 6);
      }
    }
    walkers.forEach((person, index) => {
      const distance = reduced.matches ? 63 + index * 180 : (40 + index * 180 + clock * (18 + index * 8)) % world;
      person.set(reduced.matches ? 'idle' : 'walk');
      person.step(dt);
      person.draw(g, distance - cam, ground - 27, 1);
    });
    actor.set(walking ? 'walk' : 'idle');
    if (walking) actor.face(walking, 0);
    actor.step(dt);
    playerMarker(g, x - cam, ground - 1, 10);
    actor.draw(g, x - cam - 12, ground - 32, 1.5);
    const stripWidth = canvas.width - 24;
    g.fillStyle = '#102416';
    g.fillRect(10, canvas.height - 9, stripWidth + 4, 6);
    for (const place of places) {
      g.fillStyle = theme.door;
      g.fillRect(12 + (place.x / world) * stripWidth, canvas.height - 7, 2, 2);
    }
    g.fillStyle = '#00FF68';
    g.fillRect(12 + (x / world) * stripWidth - 1, canvas.height - 8, 3, 4);
    const stretch = route.sections.findLast((section) => section.x <= x);
    g.fillStyle = '#102416';
    g.fillRect(0, 0, canvas.width, 19);
    g.fillStyle = '#D9F3D5';
    g.font = 'bold 10px monospace';
    gfLabel(g, stretch.name, 8, 13, canvas.width - 16);
    canvas.dataset.x = String(Math.round(x));
    if (enterButton) enterButton.disabled = !here;
    const current = stretch.name + (here ? '. 🔓 ' + here.label + (here.mark==='done'?' ✓':'') + '.' : '. Walk to a marked entrance.');
    if (current !== location) {
      location = current;
      options.onNear?.(here, current);
    }
  }

  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    if (document.hidden || document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]')) resetInput();
    const walking = Math.sign(axis + [...pointer.values()].reduce((sum, value) => sum + value, 0));
    velocity+=(walking*134-velocity)*(reduced.matches?1:1-Math.exp(-18*dt));
    if(document.hidden||document.body.dataset.paused==='yes'||document.querySelector('dialog[open]'))velocity=0;
    if(Math.abs(velocity)>.1)move(velocity*dt);
    if (!reduced.matches) clock += dt;
    draw(dt, walking);
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener('blur', resetInput);
  raf = requestAnimationFrame(frame);
  return {
    nearest,
    placeAt,
    controls,
    setAxis(value) { axis = value; },
    stop() {
      stopGlide();stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('blur', resetInput);
      resetInput();
    }
  };
}
