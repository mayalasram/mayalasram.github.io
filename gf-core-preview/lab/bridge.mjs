import {checkpoints} from './checkpoints.mjs';
import {registry} from './worlds.mjs';
import {BELGRADE_CAST,TUNIS_CAST} from '../../shared/characters/cast.js';
import {createActor} from '../../shared/characters/sprites.js';
import {drawAvatar} from './avatar.mjs';
import {palette} from './identity.mjs?v=qa2';
import {saveEngine} from './saves.mjs';

export function connect(identity,quiet){
 const byId=id=>document.getElementById(id);
 const sessions=new Map();
 const dialog=byId('stage'), status=byId('worldRoster');
 function leave(){
   dialog.querySelector('iframe')?.remove();
   delete window.gfSession;
   dialog.close();
 }
 dialog.oncancel=e=>{e.preventDefault();leave()};
 byId('return').onclick=leave;
 window.addEventListener('pagehide',leave);
 const rows=byId('safeRows');
 // Never show a previous profile's collection after switching identities.
 document.addEventListener('click',e=>{if(e.target.closest('[data-go]'))rows.replaceChildren()});
 byId('safeCheck').onclick=()=>{
   const p=identity.current;
   rows.textContent='Validate an identity to inspect your collections.';
   if(!p?.locked)return;
   rows.textContent='Read only · city items stay in their original campaigns.';
   for(const world of ['belgrade','tunis'])for(const slot of ['a','b']){
     const line=document.createElement('p');
     line.textContent=world+' / '+slot+' — ';
     try{
       const record=p.mode==='local'?saveEngine(localStorage).load(p,world,'campaign',slot)
         :sessions.get(JSON.stringify([p.id,p.characterId,world,slot]));
       line.textContent+=record?Object.entries(record.games).map(([id,g])=>
         [id,g.done?'complete':'open',...g.inventory,...(g.rewards||[])].join(' ')).join(' · '):'Empty';
     }catch{line.textContent+='Unreadable checkpoint. Keep your existing backup.'}
     rows.append(line);
   }
 };
 function launch(world){
   const p=identity.current,slot=byId('campaign').value;
   if(!p?.locked){status.textContent='Create or restore an identity and validate it first.';return}
   const engine=saveEngine(p.mode==='local'?localStorage:null);
   const scope=[p,world,'campaign',slot];
   const key=JSON.stringify([p.id,p.characterId,world,slot]);
   const local=p.mode==='local';
   let record=local?engine.load(...scope):sessions.get(key);
   if(record&&!confirm('Resume '+world+' slot '+slot+' with autosave?'))return;
   const warning=byId('warning');
   warning.textContent='';
   quiet();
   const frame=document.createElement('iframe');
   frame.title=world==='tunis'?'Love Tunis':'Love Belgrade';
   byId('label').textContent=p.family+' / '+slot+' / '+(local?'Autosave':'Guest · memory only');
   drawAvatar(byId('profile').getContext('2d'),p.appearance,palette[p.color].analog);
   function write(value){
     if(window.gfSession!==adapter)return;
     try{
       const state=JSON.parse(value);
       const data={snapshot:value,inventory:state.items.map(item=>typeof item==='string'?item:item.id),progress:0};
       if(local)record=engine.save(...scope,data,record?.revision??0);
       else sessions.set(key,record={...data,games:checkpoints(world,state)});
     }catch{warning.textContent='Save failed. Check storage or reopen this slot before continuing.'}
   }
   const adapter={world,leave,getItem:k=>k.includes('.core.')?null:record?.snapshot??null,
     setItem:(_,v)=>write(v),removeItem:()=>{warning.textContent='Original checkpoint retained until the next autosave.'}};
   window.gfSession=adapter;
   frame.src='../../'+(world==='tunis'?'tunis':'arcades')+'/index.html#gf';
   dialog.append(frame);dialog.showModal();frame.focus();
 }
 for(const [id,world,cast] of [['chooseBelgrade','belgrade',BELGRADE_CAST],['chooseTunis','tunis',TUNIS_CAST]]){
   const button=byId(id);
   button.textContent=world==='tunis'?'Love Tunis':'Love Belgrade';
   for(const person of cast){
     const c=document.createElement('canvas');
     c.width=96;c.height=120;c.setAttribute('aria-hidden','true');
     const actor=createActor(person.id);actor.set('idle');actor.draw(c.getContext('2d'),16,8,4);
     button.append(c,document.createTextNode(person.name));
   }
   const roles=document.createElement('small');roles.style.display='block';roles.textContent=registry.list(world).map(e=>e.game+' · '+e.cast[0].split(':')[2]).join(' / ');button.append(roles);
   button.onclick=()=>{try{launch(world)}catch(e){status.textContent='Cannot open slot. '+e.message}};
 }
}
