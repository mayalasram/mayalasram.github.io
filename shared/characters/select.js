import { cleanName } from './names.js';
import { createActor } from './sprites.js';

const style = document.createElement('style');
style.textContent = `
.cast-select-overlay {
  position:fixed; inset:0; z-index:1000; display:grid; place-items:center;
  box-sizing:border-box; overflow:auto; padding:clamp(12px,3vw,32px);
  background:rgba(8,14,9,.94); color:#D0D2CC;
  font-family:ui-monospace, SFMono-Regular, Menlo, monospace;
  padding-top:64px;
}
@media (max-width:720px) {
  .cast-select-overlay { padding-top:136px; }
}
.cast-select-panel {
  box-sizing:border-box; width:min(100%,980px); max-height:94dvh; overflow:auto;
  margin:auto; padding:clamp(14px,3vw,28px);
  background:#263D2B; border:3px solid #777D77;
  box-shadow:0 0 0 3px #102416, 0 12px 36px #0009;
}
.cast-select-kicker { color:#B6FF00; letter-spacing:.16em; font-size:.76rem; margin:0 0 8px; }
.cast-select-title { color:#D0D2CC; font-size:clamp(1.2rem,3vw,2rem); margin:0 0 8px; }
.cast-select-intro { max-width:70ch; line-height:1.55; color:#D9E2D6; }
.cast-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin:16px 0; }
.cast-card { display:grid; grid-template-columns:92px minmax(0,1fr); gap:4px 12px; align-items:start; width:100%; min-width:0; text-align:left; color:#102416; background:#B7B9B3; border:3px solid #454B47; border-top-color:#F4F1EA; border-left-color:#F4F1EA; padding:10px; cursor:pointer; }
.cast-card[aria-pressed="true"] { outline:3px solid var(--cast-accent,#00FF68); outline-offset:2px; border-color:var(--cast-accent,#00FF68); }
.cast-card:focus-visible,.cast-select-overlay button:focus-visible,.cast-select-overlay input:focus-visible { outline:3px solid #00FF68; outline-offset:3px; }
.cast-card canvas { grid-row:span 4; width:92px; height:112px; image-rendering:pixelated; background:#D0D2CC; border:2px solid var(--cast-accent,#777D77); }
.cast-name { font-size:1.05rem; font-weight:800; margin:0; }
.cast-role,.cast-copy,.cast-traits,.cast-bio { margin:0; font-size:.82rem; line-height:1.45; overflow-wrap:anywhere; }
.cast-role { color:#354F3D; font-weight:700; }
.cast-copy { margin-top:4px; }
.cast-traits { color:#354F3D; }
.cast-bio { color:#354F3D; }
.cast-name-form { display:grid; grid-template-columns:minmax(0,1fr) auto auto; gap:10px; align-items:end; padding:14px 0 4px; border-top:1px solid #77877C; }
.cast-name-form[hidden] { display:none; }
.cast-name-field { display:grid; gap:6px; min-width:0; }
.cast-name-field label { font-size:.8rem; color:#D9E2D6; }
.cast-name-field input { box-sizing:border-box; width:100%; min-height:44px; padding:8px 10px; background:#F4F1EA; color:#102416; border:2px solid #454B47; font:inherit; }
.cast-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
.cast-select-overlay button { min-height:44px; padding:9px 14px; color:#102416; background:#D0D2CC; border:2px solid #454B47; border-top-color:#F4F1EA; border-left-color:#F4F1EA; font:inherit; cursor:pointer; }
.cast-select-overlay button:disabled { opacity:.5; cursor:not-allowed; }
.cast-select-hint { color:#B6FF00; font-size:.76rem; line-height:1.5; margin:10px 0 0; }
.cast-select-panel > .gf-language { margin:0 0 12px; }
@media(max-width:640px) {
  .cast-grid { grid-template-columns:1fr; }
  .cast-card { grid-template-columns:76px minmax(0,1fr); }
  .cast-card canvas { width:76px; height:94px; }
  .cast-name-form { grid-template-columns:1fr 1fr; }
  .cast-name-field { grid-column:1/-1; }
}
`;
let styled = false;

export function mountCharacterSelect(parent, options) {
  if (!styled) { document.head.append(style); styled = true; }
  const root = document.createElement('div');
  root.className = 'cast-select-overlay';
  root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true');
  root.setAttribute('aria-labelledby','cast-select-title');
  const panel = document.createElement('section');
  panel.className = 'cast-select-panel';
  const kicker = document.createElement('p');
  kicker.className = 'cast-select-kicker';
  kicker.textContent = 'GIRVINIA_FLOOW / CHARACTER SELECT';
  const title = document.createElement('h1');
  title.className = 'cast-select-title';
  title.id = 'cast-select-title';
  title.textContent = options.title || 'Choose your perspective';
  const intro = document.createElement('p');
  intro.className = 'cast-select-intro';
  intro.textContent = 'Choose a character. Their perspective changes what they notice, not the story itself. You can use the mouse or keyboard.';
  const grid = document.createElement('div');
  grid.className = 'cast-grid';
  panel.append(kicker,title,intro,grid);

  const actors = options.cast.map(person => createActor(person.id));
  const cards = [];
  let focusedIndex = 0;
  let selectedIndex = -1;
  let lastSelectAt = 0;
  let pointerLockUntil = 0;

  options.cast.forEach((person,index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'cast-card';
    card.style.setProperty('--cast-accent',person.accent || '#00FF68');
    card.setAttribute('aria-pressed','false');
    card.setAttribute('aria-label',person.name + '. ' + person.title + '. Select this character.');
    card.tabIndex = index === 0 ? 0 : -1;
    const canvas = document.createElement('canvas');
    canvas.width = 92; canvas.height = 112;
    canvas.setAttribute('aria-hidden','true');
    const name = document.createElement('p'); name.className='cast-name'; name.textContent=person.name;
    const role = document.createElement('p'); role.className='cast-role'; role.textContent=person.title+' · '+person.toolLabel;
    const copy = document.createElement('p'); copy.className='cast-copy'; copy.textContent=person.intro;
    const traits = document.createElement('p'); traits.className='cast-traits'; traits.textContent=person.traits.join(' · ');
    const bio = document.createElement('p'); bio.className='cast-bio'; bio.textContent=person.bio;
    card.append(canvas,name,role,copy,traits,bio);
    card.addEventListener('focus',()=>{focusedIndex=index;cards.forEach((item,i)=>item.tabIndex=i===index?0:-1);});
    card.addEventListener('click', (event) => {
      const pointer = event.detail > 0 || Boolean(event.pointerType);
      if (!pointer) {
        select(index, false);
        return;
      }
      const now = performance.now();
      if (now < pointerLockUntil && index !== selectedIndex) return;
      if (index === selectedIndex && now - lastSelectAt > 40 && now - lastSelectAt < 700) {
        form.requestSubmit();
        return;
      }
      select(index, event.pointerType === 'touch' || (!event.pointerType && matchMedia('(pointer: coarse)').matches));
      lastSelectAt = now;
      pointerLockUntil = now + 450;
    });
    grid.append(card); cards.push(card); actors[index].canvas=canvas;
  });

  const form = document.createElement('form');
  form.className='cast-name-form';
  form.hidden=true;
  const fieldWrap=document.createElement('div'); fieldWrap.className='cast-name-field';
  const label=document.createElement('label'); label.htmlFor='cast-display-name'; label.textContent='Your display name';
  const field=document.createElement('input'); field.id='cast-display-name'; field.type='text'; field.maxLength=20; field.autocomplete='nickname'; field.enterKeyHint='go';
  fieldWrap.append(label,field);
  const play=document.createElement('button'); play.type='submit'; play.id='cast-start'; play.textContent='Confirm character & start';
  const reset=document.createElement('button'); reset.type='button'; reset.textContent='Default name';
  reset.addEventListener('click',()=>{if(selectedIndex>=0)field.value=options.cast[selectedIndex].name;field.focus();});
  form.append(fieldWrap,play,reset);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(selectedIndex<0)return;
    const person=options.cast[selectedIndex];
    options.onPlay({id:person.id,displayName:cleanName(field.value,person.name)});
  });
  panel.append(form);

  const actions=document.createElement('div'); actions.className='cast-actions';
  if(options.continueId) {
    const again=document.createElement('button'); again.type='button';
    again.textContent='Continue as '+(options.continueLabel||options.continueId);
    again.addEventListener('click',()=>options.onContinue());
    actions.append(again);
  }
  panel.append(actions);
  const hint=document.createElement('p'); hint.className='cast-select-hint';
  hint.textContent='CONTROLS: tap a portrait, then confirm. A second tap on the same portrait also starts. ← / → to move · SPACE / ENTER to select.';
  panel.append(hint);
  const language=document.querySelector?.('.gf-language');
  const languageHome=language?.parentElement;
  if(language)panel.prepend(language);
  root.append(panel);
  parent.append(root);

  let focusTicket=0,disposed=false;
  function focusSoon(node) {
    const ticket=++focusTicket;
    setTimeout(()=>{
      if(ticket!==focusTicket||disposed||!root.isConnected)return;
      node.focus();
    },0);
  }
  function select(index, touch) {
    selectedIndex=(index+options.cast.length)%options.cast.length;
    cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(i===selectedIndex)));
    const person=options.cast[selectedIndex];
    field.value=(options.names&&options.names[person.id])||person.name;
    form.hidden=false;
    // Wait until the activating key has finished. Focusing the name field
    // during keydown lets Space type into it and Enter submit the form.
    focusSoon(touch?play:field);
  }
  function typing(event) {
    const tag=event.target?.tagName;
    return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT';
  }
  function onKey(event) {
    if(!root.isConnected||disposed)return;
    if(event.key==='Tab') {
      const items=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(el=>!el.hidden&&el.offsetParent!==null);
      if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      const inside=root.contains(document.activeElement);
      if(!inside||(event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last)){
        event.preventDefault();event.stopPropagation();
        (event.shiftKey?last:first).focus();
      }
      return;
    }
    if(typing(event)||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key===' '||event.key==='Enter') {
      const host=event.target?.closest?.('.cast-card')||event.target;
      const index=cards.indexOf(host);
      if(index<0&&root.contains(event.target)&&event.target?.tagName==='BUTTON')return;
      event.preventDefault();event.stopPropagation();
      if(!event.repeat)select(index>=0?index:focusedIndex,false);
      return;
    }
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key)) {
      event.preventDefault();event.stopPropagation();
      focusTicket++;
      const delta=event.key==='ArrowRight'||event.key==='ArrowDown'?1:-1;
      cards[(focusedIndex+delta+cards.length)%cards.length].focus();
    }
  }
  const keyHost=globalThis.window||globalThis;
  keyHost.addEventListener('keydown',onKey,true);
  const onKeyUp = event => {
    if(!root.isConnected)return;
    if([' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)&&!typing(event)) event.stopPropagation();
  };
  keyHost.addEventListener('keyup',onKeyUp,true);
  const first=cards[0]; if(first)first.focus();
  let last=performance.now(),raf=0;
  function tick(now) {
    if(disposed)return;
    const dt=Math.min(.05,(now-last)/1000||0);last=now;
    actors.forEach((actor,index)=>{
      actor.set('idle');actor.step(dt);
      const g=actor.canvas.getContext('2d');g.imageSmoothingEnabled=false;
      g.clearRect(0,0,actor.canvas.width,actor.canvas.height);
      g.fillStyle='#D0D2CC';g.fillRect(0,0,actor.canvas.width,actor.canvas.height);
      actor.draw(g,16,8,4);
    });
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
  return ()=>{disposed=true;cancelAnimationFrame(raf);keyHost.removeEventListener('keydown',onKey,true);keyHost.removeEventListener('keyup',onKeyUp,true);if(language&&languageHome)languageHome.prepend(language);root.remove();};
}
