import {localExit} from './speech.js?v=say2';
import {hush} from '../audio/chatter.mjs';
import {jewellery} from './locker-ui.mjs';
import {pieces} from './locker.mjs';
import {drawPose} from './sprites.js?v=night3';
export const artist={
 name:'Cxstello-SpineCorteks',
 site:'https://spinecorteks.github.io/',
 instagram:'https://www.instagram.com/spinecorteks/',
 pin:'https://maps.app.goo.gl/3qB3y49qPnxZUdzM8'
};
export function appears(city,roll=Math.random(),preview=false){
 return city==='tunis'&&(preview||roll<.32);
}
function portrait(g,x,y,s,frame){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
 drawPose(g,'npc:cxstello',frame<0?'idle':'walk',Math.max(frame,0),-8,-20,1);
 const b=(x,y,w,h,color='#ecf1fa')=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 b(-6,-21,10,3,'#211c2b');b(-6,-19,2,9,'#211c2b');b(-5,-21,1,7,'#c369a3');
 b(4,-18,1,4,'#211c2b');b(5,-17,1,3);b(-4,-14,8,1,'#959ead');
 for(const sign of [-1,1]){
  for(let i=0;i<4;i++)b(sign*(4-i),-13+i,1,1);
  b(sign*5,-9,2,1);b(sign*5,-13,1,2);
 }
 b(0,-10,1,3);b(-3,-6,7,1,'#d5d3de');b(3,-5,1,2);
 g.restore();
}
export function talk(volume,anchor){
 document.dispatchEvent(new CustomEvent('gf:talk',{detail:{actor:'cxstello',line:'My jewellery. My city.',volume:typeof volume==='number'?volume:(document.body.dataset.sound==='on' ? .45 : 0)}}));
 const d=document.createElement('dialog');
 d.setAttribute('aria-label',artist.name);
 if(document.querySelector('dialog.cx-chat[open]'))return;
 const fr=document.documentElement.lang==='fr';
 const previous=document.activeElement;
 const tr=(en,translation)=>fr?translation:en;
 d.className='cx-chat';
 const close=document.createElement('button');
 close.textContent=tr('× Back to game','× Retour au jeu');
 localExit(d,close);
 const body=document.createElement('div');body.className='speech-scroll';
 d.append(close,body);
 function add(tag,text,parent=body){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node}
 add('strong',artist.name);
 const pair=add('div','');pair.className='speech-pair';
 const face=add('canvas','',pair);face.width=94;face.height=100;face.setAttribute('aria-hidden','true');
 portrait(face.getContext('2d'),47,93,4,-1);
 add('p',tr('Listen to this… Even when I stand still, something I made keeps moving.','Écoute… Même quand je reste immobile, ce que je crée continue de bouger.'),pair).className='speech-line';
 add('small',tr('She lifts her wrist. Three little clicks, then the soft drag of a chain.','Elle lève le poignet. Trois petits clics, puis le frottement léger d’une chaîne.'));
 const locker=add('details','');add('summary',tr('See the jewellery · Locker','Voir les bijoux · Casier'),locker);
 const links=add('details','');add('summary',tr('Meet the artist ↗','Découvrir la créatrice ↗'),links);
 add('p','Independent jewellery · silver-toned chainmail, spikes and mesh. This conversation is fictional.',links);
 for(const [label,url] of [['Visit SpineCorteks',artist.site],['Instagram · @spinecorteks',artist.instagram],['Walk to EKCCI · La Marsa',new URL('../walk/?city=tunis&stop=ekcci&v=locker1',import.meta.url).href],['EKCCI · 1 Rue Ali Kallel · Google Maps',artist.pin]]){
  const a=add('a',label+' ↗',links);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;color:#00FF68;min-height:44px;padding:10px 0;text-decoration:underline';
 }
 // Keep the local exit usable even if a storage read fails.
 locker.addEventListener('toggle',()=>{
  if(!locker.open||locker.children.length>1)return;
  try{jewellery(locker)}catch{add('p',tr('Locker unavailable.','Casier indisponible.'),locker)}
 });
 const position=()=>{
  d.style.marginTop='auto';
  if(!anchor?.isConnected||body.querySelector('details[open]'))return;
  const rect=anchor.getBoundingClientRect(),h=d.offsetHeight;
  d.style.marginTop=Math.max(4,Math.min(innerHeight-h-4,rect.top+(rect.height-h)/2))+'px';
 };
 const dismiss=e=>{if(e.target===d&&e.clientX!==0){
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 }};
 d.onclick=dismiss;
 d.onclose=()=>{
  observer.disconnect();window.removeEventListener('resize',position);hush();d.remove();
  if(anchor?.isConnected&&anchor.tabIndex>=0)anchor.focus({preventScroll:true});
  else if(previous?.isConnected)previous.focus({preventScroll:true});
 };
 const observer=new ResizeObserver(position);
 document.body.append(d);d.showModal();close.focus({preventScroll:true});
 observer.observe(d);window.addEventListener('resize',position);position();
}
export function wanderer(city,preview=false,volume){
 if(!appears(city,Math.random(),preview))return null;
 const button=document.createElement('button');
 button.type='button';button.textContent='!  Talk to '+artist.name;
 button.style.cssText='color:#ffd9ed;background:#302436;border:1px solid #ffa2d5;min-height:44px;font:bold 13px monospace;padding:9px;max-width:100%;overflow-wrap:anywhere';
 let surface;button.onclick=()=>talk(volume?.(),surface);
 const phase=Math.random()*6.28,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let x,y;
 return {button,draw(g,time,w,feet,scale=2){
   surface=g.canvas;const t=still?0:time;
   x=Math.round(w*(.5+.36*Math.sin(phase+t/5100)));y=feet;
   portrait(g,x,y,scale,still?-1:Math.floor(t/170)%4);
   g.fillStyle='#ff98d4';g.fillRect(x-8,y-22*scale-19,16,17);
   g.fillStyle='#291532';g.fillRect(x-1,y-22*scale-16,3,7);g.fillRect(x-1,y-22*scale-7,3,3);
  },hit(a,b){return Math.abs(a-x)<21&&b>y-68&&b<y+6}};
}
// Djerba uses location panels rather than a scrolling street canvas.
export function islandGuest(scene){
 const guest=wanderer('tunis');if(!guest)return;
 const strip=document.createElement('canvas');strip.width=320;strip.height=72;strip.setAttribute('aria-hidden','true');
 strip.style.cssText='width:100%;max-width:480px;height:auto;display:block;background:#292633';
 scene.append(strip,guest.button);
 const g=strip.getContext('2d');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(time){
  if(!strip.isConnected)return;
  g.clearRect(0,0,320,72);g.fillStyle='#676070';g.fillRect(0,66,320,3);guest.draw(g,time,320,66);
  if(!still)requestAnimationFrame(frame);
 }
 strip.onclick=()=>guest.button.click();requestAnimationFrame(frame);
}

// Names from the designer’s public collection. These are illustrations, not an inventory.
export const collection=[
 ['Bow Choker','A metal bow with two pointed drops at the knot.'],
 ['Black Heart','A dark heart hangs below a collar of linked rings.'],
 ['Three Thorns','Three spikes hang from the lower of two chains.'],
 ['Ring Collar','A wide woven collar closes around a single ring.']
];
export function displayCase(){
 const box=document.createElement('div'),caption=document.createElement('p');
 caption.setAttribute('role','status');
 box.style.cssText='padding:10px;background:#292532;color:#ffeaca';
 const label=document.createElement('p');label.textContent='SpineCorteks · Select a display. Two free digital keepsakes. Ask EKCCI about real stock.';box.append(label);
 const rack=document.createElement('div');
 const buttons=collection.map(([name,desc],i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' · '+name;
  b.onclick=()=>{buttons.forEach(node=>node.setAttribute('aria-pressed',String(node===b)));caption.textContent=desc;
   rack.replaceChildren();
   const piece=pieces.find(p=>p.display===i);
   if(piece)jewellery(rack,[piece]);
   else rack.textContent='Select 2 · Black Heart or 3 · Three Thorns to collect.';};
  box.append(b);return b;
 });
 box.append(caption,rack);buttons[1].click();
 return {box,pick:x=>buttons[Math.max(0,Math.min(3,Math.floor(x/120)))].click()};
}
