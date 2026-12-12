import {hosts,crate} from '../../tunis/guests/eddisco.js?v=say1';
import {evening,courts} from './menzel.js';
import {stamped} from './island.js';
import {encounter} from '../../tunis/guests/room.mjs?v=say1';
import {drawPose} from '../characters/sprites.js?v=duet2';
import {mountOverview} from '../map/overview.js?v=crate1';
import {direction} from '../../assets/controls.js';
import {tip} from '../locale/invite.mjs';
import {openCommunity} from '../shell/community.js?v=fr1';
import {soundControl} from './sound.js?v=crate1';
import {moveFeet,floorAt} from './footpath.js';
import {cities} from './routes.js?v=crate1';
import {layouts,colors,network} from './network.js?v=crate1';
import {wanderer,displayCase} from '../characters/cxstello.js?v=say1';
import {placeCard} from '../places/card.js?v=crate1';
import {paint,width,height} from './scenery.js?v=crate1';
import {createActor} from '../characters/sprites.js?v=field1';

const el=(tag,cls,text='')=>{
 const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
};
function button(text,action){
 const b=el('button','',text);b.type='button';b.onclick=action;return b;
}
function canvas(w,h,label){
 const c=el('canvas','');c.width=w;c.height=h;c.setAttribute('aria-label',label);return c;
}
const home=city=>city==='tunis'?'bhar':'trg';
import {studioEntry} from '../../tunis/zou/studio.mjs?v=say1';
export function atlasButton(city,actor,visit,start,studio){
 const launch=button('Neighbourhood',()=>{
  const initial=typeof start==='function'?start():start;
  const street=[...cities[city].places.values()].find(p=>p.game===initial)?.id||initial;
  const modal=el('dialog','walk-modal');modal.setAttribute('aria-label','City walks');
  document.body.append(modal);
  const dispose=mountAtlas(modal,{city,actor,visit,start:street,studio,close:()=>modal.close()});
  modal.addEventListener('close',()=>{dispose();modal.remove();if(launch.isConnected)launch.focus()},{once:true});
  modal.showModal();modal.querySelector('.walk-aerial canvas').focus({preventScroll:true});
 });
 launch.className='walk-launch';return launch;
}

export function mountAtlas(root,{city,actor,visit,start,studio,close}){
 const data=cities[city],tn=city==='tunis';
 let place=data.places.get(start)||data.places.get(home(city)),line=place.lines[0];
 let night=false;
 let x=240,y=151,inside=place.kind==='shop'&&new URLSearchParams(location.search).get('shop')==='1',previous=0,frame,dx=0,dy=0,target=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const person=createActor(actor||(tn?'Zoufreya':'nika'),true);
 // Decorative pedestrians use the existing anonymous street cast only.
 const walkers=['npc:walker-a','npc:walker-b'].map(id=>createActor(id));
 const shell=el('div','walk'),hero=el('div','walk-hero'),map=el('div','walk-map');
 const placeName=el('h2',''),route=el('select',''),select=el('select',''),turns=el('div','walk-turns');
 const live=el('div','walk-now'),tools=el('div','walk-tools'),pad=el('div','walk-pad');
 const stage=canvas(width,height,'Walk with arrow keys or tap a spot on the pavement');
 const image=canvas(width,height,''),board=canvas(960,560,'Route diagram. Use the menus for keyboard navigation.');
 stage.tabIndex=0;
 const g=stage.getContext('2d'),bg=image.getContext('2d'),chart=board.getContext('2d');
 const heading=el('div','walk-top');
 heading.append(el('strong','',tn?'01 / TUNIS':'02 / BELGRADE'),el('span','',data.places.size+' STOPS'));
 if(close)heading.append(button('Back to game ×',close));
 else if(location.hash!=='#gf'){
  const swap=el('a','',tn?'Belgrade ↗':'Tunis ↗');swap.href='?v=locker1&city='+(tn?'belgrade':'tunis');heading.append(swap);
 }
 const sound=close?null:soundControl(heading,city);
 const session=studio||{state:{items:[]},volume:()=>sound?.volume()||0,quiet:()=>sound?.mute?.()};
 const venue=el('div','walk-studio');
 let gap;
 const back=button('',()=>step(-1)),forward=button('',()=>step(1));
 const cafe=button('Enter café',()=>{inside=!inside;arrive(place.id,line,240)});
 const play=button('Enter game',()=>{if(place.game&&visit){close();visit(place.game)}});
 const links=el('div','walk-links');
 links.append(back,forward);
 placeName.setAttribute('aria-live','polite');
 live.append(placeName,cafe,play,venue);
 const note=el('p','','Walk with arrows or tap the ground. Cross either edge to continue. Choose a turn below.');
 let guest,display;
 const visitor=el('div','walk-visitor');
 const info=el('div','walk-info');
 hero.append(live,stage,links,pad,turns,visitor,note,info);
 route.setAttribute('aria-label','Walking route');select.setAttribute('aria-label','Jump to a place');
 for(const a of data.lines)route.add(new Option(a.title,a.index));
 for(const p of [...data.places.values()].sort((a,b)=>a.name.localeCompare(b.name)))
  select.add(new Option(p.name+(p.game?' • game':''),p.id));
 tools.append(route,select);
 const hint=el('p','','Tap a dot to travel  /  Large dots are junctions  /  Green dots open game districts in campaign mode.');
 const strip=el('div','walk-strip');
 const invite=button('＋ Add a business or organisation',()=>openCommunity({kind:'Business',world:tn?'Tunis':'Belgrade'}));
 invite.className='gf-share';
 map.append(tools,invite,board,hint,strip);
 let aerial;
 const aerialBox=el('div','walk-aerial');
 const won=p=>p.island?stamped(p.id,session.state?.djerba,session.state?.items):p.id==='eddisco'?session.state.items.includes('ryder-vinyl'):p.id==='manar'?session.state?.items.includes('manar-vinyl'):p.id==='hafsia'?session.state?.items.includes('zou-windscreen'):session.won?.(p);
 const tabs=['City map','Neighbourhood','Street view',...(tn?['Djerba']:[])].map((name,i)=>button(name,()=>show(i)));
 function selected(i){tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
 function show(i){
  const dest=aerial?.nearest()?.street;
  streetView();
  if(dest&&dest!==place.id)jump(dest);
  if(i===2){stage.focus();return}
  if(i===3&&!place.island)jump('houmt');
  const local=i===1;
  selected(i);
  stop();
  const c=canvas(960,560,i===3?'Djerba':local?'Neighbourhood':'Top-down map'),status=el('p','');
  status.setAttribute('aria-live','polite');c.tabIndex=0;
  aerialBox.replaceChildren(c,status,el('p','',local?'Tap a building to walk there. Tap again to enter its street.':'Tap a stop or use the arrows. Press Enter nearby to visit.'));
  aerial=mountOverview(c,{theme:city,local,island:i===3,won,places:[],startId:place.id,actorId:actor||(tn?'Zoufreya':'nika'),
    onNear:(p,text)=>{status.textContent=text}});
  const visitStop=p=>{if(p){streetView();jump(p.street);if(!local)show(1)}};
  c.onclick=e=>visitStop(aerial.placeAt(e));
  c.onkeydown=e=>{
   const dir=direction(e.key);
   if(dir){e.preventDefault();aerial.selectDirection(dir,e.code||e.key)}
   else if(['Enter',' '].includes(e.key)){e.preventDefault();visitStop(aerial.nearest())}
  };
  c.onkeyup=e=>aerial?.release(e.code||e.key);
  c.onblur=()=>aerial?.reset();
  aerialBox.append(aerial.controls(()=>visitStop(aerial.nearest())));
  hero.hidden=true;map.hidden=true;aerialBox.hidden=false;
  c.focus({preventScroll:true});
 }
 function streetView(){
  aerial?.stop();aerial=null;aerialBox.hidden=true;hero.hidden=false;map.hidden=false;
  selected(2);
 }
 aerialBox.style.gridColumn='1 / -1';aerialBox.hidden=true;
 heading.append(...tabs);selected(2);
 const reminder=tip(map,tn?'Tunis':'Belgrade');
 let visits=0;
 shell.append(heading,hero,map,aerialBox);root.append(shell);
 function arrive(id,next,pos=240){
  if(!inside&&visits++%4===0)reminder();
  line=next;place=data.places.get(id);x=pos;y=151;target=null;
  const i=line.stops.indexOf(id);
  const near=n=>data.places.get(line.stops[i+n]);
  back.textContent=near(-1)?'← '+near(-1).name:'Start of walk';back.disabled=!near(-1)||inside;
  forward.textContent=near(1)?near(1).name+' →':'End of walk';forward.disabled=!near(1)||inside;
  cafe.hidden=!courts.includes(id)&&!['cafe','shop'].includes(place.kind);cafe.textContent=inside?'Outside':courts.includes(id)?'Enter courtyard':id==='eddisco'?'Enter Eddisco':place.kind==='shop'?id==='tezdaine'?'Enter Coté Bamboo':id==='bourgo'?'Hands & Plants':'Enter shop':'Enter café';
  let entry=tn&&studioEntry(id,session);
  if(tn&&id==='eddisco')entry=crate(session);
  if(place.island){
   entry=el('div','walk-turns');
   if(!inside)entry.append(button(night?'Daylight':'Night walk',e=>{
    night=!night;e.currentTarget.textContent=night?'Daylight':'Night walk';
   }));
   if(id==='tezdaine'&&inside)entry.append(encounter('gigi',session));
   if(session.openIsland){
    const label=id==='bourgo'?'Hands & Plants':id==='tezdaine'&&inside?'Coté Bamboo':'Island activity';
    entry.append(button(label,()=>{close();session.openIsland(id,id==='tezdaine'&&inside)}));
   }else{
    const link=el('a','','Play island quests ↗');link.href='../../tunis/?island='+id;link.target='_blank';link.rel='noopener';link.onclick=()=>sound?.mute();entry.append(link);
   }
  }
  venue.hidden=!entry;venue.replaceChildren(...(entry?[entry]:[]));
  play.hidden=!visit||!place.game;
  guest=wanderer(city,new URLSearchParams(location.search).get('guest')==='cx',session.volume);
  display=tn&&inside&&place.id==='ekcci'?displayCase():null;
  visitor.replaceChildren(...(guest?[guest.button]:[]),...(display?[display.box]:[]));
  info.replaceChildren(placeCard(place.island?'djerba':city,id==='tezdaine'&&inside?place.shops[0]:place,inside||!!info.firstChild?.open));
  placeName.textContent="🔓 "+(place.island?'Djerba · ':'')+place.name+(won(place)?" ✓":"")+(inside?' · Inside':'');
  route.value=line.index;select.value=id;
  turns.replaceChildren();
  if(!inside)for(const other of place.lines.filter(a=>a!==line)){
   turns.append(button('↳ '+other.title,()=>go(id,other)));
  }
  shell.style.setProperty('--route',colors[line.index]);
  strip.replaceChildren(...line.stops.map(key=>{
   const b=button(data.places.get(key).name,()=>go(key,line));
   if(key===id)b.setAttribute('aria-current','location');return b;
  }));
  gap=paint(bg,city,place,inside);
  sound?.change(place,inside);
  note.textContent=inside&&courts.includes(id)?'Explore the courtyard. Choose Outside to return.':inside?(place.kind==='shop'?'Browse the displays. Choose Outside to return.':'Walk between the tables. Choose Outside to return.'):
   'Arrows or tap to walk. Cross either edge to continue.'+(gap?' Walk up the marked steps to '+(place.lines.length>1?'turn onto another route.':'reach the next street.'):'');
  if(gap){
   bg.fillStyle='#171b28';bg.fillRect(gap.x-7,95,15,14);
   bg.fillStyle='#00ff68';bg.fillRect(gap.x,99,2,8);
   for(let j=0;j<5;j++)bg.fillRect(gap.x-j,98+j,2*j+2,1);
  }
  network(chart,city,data,line,place,won);
  render(0,0,0);
 }
 function go(id,next){
  inside=false;stop();arrive(id,next);stage.focus({preventScroll:true});
 }
 function step(n){
  const id=line.stops[line.stops.indexOf(place.id)+n];
  if(id&&!inside)go(id,line);
 }
 route.onchange=()=>{
  const a=data.lines[Number(route.value)];
  if(a.index===8&&!place.island){go('kantara',a);return}
  go(a.stops.includes(place.id)?place.id:a.stops[0],a);
 };
 function jump(id){go(id,line.stops.includes(id)?line:data.places.get(id).lines[0])}
 select.onchange=()=>jump(select.value);
 function coords(c,e){
  const a=c.getBoundingClientRect();return [(e.clientX-a.left)*c.width/a.width,(e.clientY-a.top)*c.height/a.height];
 }
 board.onclick=e=>{
  const [a,b]=coords(board,e);let best=25,key;
  for(const [id,[u,v]] of Object.entries(layouts[city])){
   const dist=Math.hypot(a-u,b-v);if(dist<best){best=dist;key=id}
  }
  if(key)jump(key);
 };
 stage.onclick=e=>{
  const [a,b]=coords(stage,e);if(display&&b<110){display.pick(a);return}if(guest?.hit(a,b)){stop();guest.button.click();return}target=gap&&Math.abs(a-gap.x)<22&&b<123?[gap.x,103]:[a,Math.min(173,Math.max(floorAt(place,inside,gap,a),b))];stage.focus({preventScroll:true});
 };
 function stop(){dx=dy=0;target=null}
 function key(e){
  if(e.target!==stage)return;
  if(guest&&e.key.toLowerCase()==='t'&&e.type==='keydown'&&!e.repeat){stop();guest.button.click();return}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return;
  e.preventDefault();e.stopPropagation();target=null;
  if(dir[0])dx=e.type==='keyup'?0:dir[0];else dy=e.type==='keyup'?0:dir[1];
 }
 stage.onkeydown=stage.onkeyup=key;stage.onblur=stop;
 for(const [label,a,b,title] of [['←',-1,0,'left'],['↑',0,-1,'up'],['↓',0,1,'down'],['→',1,0,'right']]){
  const key=button(label,e=>{if(!e.detail)target=[x+a*38,y+b*15]});
  key.setAttribute('aria-label','Walk '+title);
  key.onpointerdown=e=>{key.focus({preventScroll:true});key.setPointerCapture(e.pointerId);target=null;dx=a;dy=b};
  key.onlostpointercapture=key.onpointercancel=key.onpointerup=stop;
  pad.append(key);
 }
 function render(time,a,b){
  g.drawImage(image,0,0);
  if(place.island&&night&&!inside){
   g.fillStyle='#11133888';g.fillRect(0,0,480,180);
   g.fillStyle='#ffefbd';
   for(let j=0;j<38;j++)g.fillRect(j*103%480,j*37%21,1,1);
   for(const u of [24,450]){
    g.fillStyle='#252637';g.fillRect(u,51,3,76);
    g.fillStyle='#ffda8d33';g.fillRect(u-14,47,31,26);
    g.fillStyle='#ffde83';g.fillRect(u-4,51,11,13);g.fillRect(u-12,126,27,2);
   }
  }
  if(!reduced.matches&&(!inside||place.kind==='cafe')){
   if(inside){
    g.fillStyle='#ffefdf88';
    for(const u of [180,300,420])for(let i=0;i<8;i++)g.fillRect(u+Math.round(2*Math.sin(time/350+i)),118-i,1,1);
   }else{
    for(let i=0;i<3;i++){
     const u=Math.round((time*.017+i*17)%510)-15,v=12+i*5;
     g.fillStyle='#27263a';g.fillRect(u,v,3,1);g.fillRect(u+3,v+1,2,1);g.fillRect(u+5,v,3,1);
    }
   }
  }
  if(!inside&&!['field','orchard','pine','bridge'].includes(place.kind)){
   walkers.forEach((walker,i)=>{
    const t=reduced.matches?0:time;
    const u=Math.round((t*.015+place.name.length*9+i*139)%520)-20;
    g.save();g.translate(i?480-u:u,132-i*5);if(i)g.scale(-1,1);
    g.fillStyle='#2c1e364d';g.fillRect(-8,-1,17,3);
    walker.draw(g,-8,-22,1);g.restore();
   });
  }
  if(!inside&&['water','bridge','port'].includes(place.kind)&&!reduced.matches){
   g.fillStyle='#ffecbe9c';
   for(let i=0;i<12;i++)g.fillRect((i*71+Math.round(4*Math.sin(time/780+i)))%475,84+i%5*4,5,1);
  }
  if(place.island&&!inside)evening(g,place.id,reduced.matches?0:time);
  if(inside&&place.id==='eddisco')hosts(g,reduced.matches?0:time);
  if(inside&&place.id==='tezdaine')drawPose(g,'npc:gigi','talk',reduced.matches?0:Math.floor(time/210)%4,308,54,3);
  guest?.draw(g,time,width,inside?165:145);
  g.save();g.translate(Math.round(x),Math.round(y));if(a<0)g.scale(-1,1);
  g.fillStyle='#1f183d75';g.fillRect(-13,-2,26,4);g.fillStyle='#00FF68';g.fillRect(-7,1,14,1);
  person.draw(g,-16,-43,2);g.restore();
 }
 function tick(now){
  const dt=Math.min(.05,(now-previous)/1000);previous=now;
  if(aerial||document.querySelector('dialog[open]:not(.walk-modal)')){stop();frame=requestAnimationFrame(tick);return}
  let a=dx,b=dy;
  if(target){
   a=Math.abs(target[0]-x)>4?Math.sign(target[0]-x):0;
   b=Math.abs(target[1]-y)>3?Math.sign(target[1]-y):0;
   if(a&&y<floorAt(place,inside,gap,x+a*5))b=1;
   else if(a&&target[1]<136)b=y<136?1:0;
   if(!a&&!b)target=null;
  }
  [x,y]=moveFeet(place,inside,gap,x,y,x+a*105*dt,y+b*63*dt);
  if(gap&&y<108){
   const next=place.lines.find(l=>l!==line)||line;
   const i=next.stops.indexOf(place.id);
   stop();arrive(next.stops[i+1]||next.stops[i-1],next);
  }
  if(x<10||x>470){
   const n=x<10?-1:1,id=line.stops[line.stops.indexOf(place.id)+n];
   if(id&&!inside)arrive(id,line,n<0?461:19);
   else{x=n<0?10:470;target=null}
  }
  if(!reduced.matches)for(const w of walkers){w.set('walk');w.face(1,0);w.step(dt)}
  person.set(a||b?'walk':'idle');person.face(a,b);if(!reduced.matches||a||b)person.step(dt);
  render(now,a,b);frame=requestAnimationFrame(tick);
 }
 function refreshWin(){
  if(['eddisco','manar','hafsia'].includes(place.id)&&won(place)&&!placeName.textContent.includes('✓')){
   placeName.textContent+=' ✓';network(chart,city,data,line,place,won);
  }
 }
 document.addEventListener('close',refreshWin,true);
 window.addEventListener('blur',stop);
 arrive(place.id,line);
 const view=new URLSearchParams(location.search).get('view');
 if(tn&&view==='island')show(3);
 else if(close||view==='neighbourhood'||view==='city')show(view==='city'?0:1);
 else stage.focus({preventScroll:true});
 frame=requestAnimationFrame(tick);
 return ()=>{document.removeEventListener('close',refreshWin,true);aerial?.stop();sound?.dispose();cancelAnimationFrame(frame);window.removeEventListener('blur',stop);shell.remove()};
}
