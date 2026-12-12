import {tr} from '../../shared/locale/lang.mjs?v=flight1';
import {locker,bindLocker} from '../../shared/characters/locker.mjs';
import {showPieces} from '../../shared/characters/locker-ui.mjs?v=flight1';
import {checkpoints} from './checkpoints.mjs';



import {drawAvatar,drawPlayer} from './avatar.mjs?v=field1';
import {palette} from './identity.mjs?v=field1';
import {saveEngine} from './saves.mjs';

export function connect(identity,quiet){
 const byId=id=>document.getElementById(id);
 const sessions=new Map();
 const bag=locker({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
 function refresh(){
  const p=identity.current,tray=byId('lockerTray');
  byId('lockerMode').textContent='';
  tray.textContent='Validate a character to open your locker.';
  if(!p?.locked)return;
  try{
   showPieces(tray,bag.list(p));
   byId('lockerMode').textContent=p.mode==='local'?'Local locker · included in your Passport':'Temporary guest locker · clears on reload';
  }catch{tray.textContent='Locker unavailable. Existing data was left untouched.'}
 }
 function attach(adapter,p){
  adapter.locker=bindLocker(bag,p,()=>window.gfSession===adapter&&identity.current===p);
  window.gfSession=adapter;
 }
 const dialog=byId('stage'), status=byId('worldRoster');
 function leave(){
   dialog.querySelector('iframe')?.remove();
   delete window.gfSession;
   dialog.close();
   refresh();
 }
 dialog.oncancel=e=>{
   e.preventDefault();
   const child=dialog.querySelector('iframe')?.contentDocument;
   const top=child?.querySelector('dialog[open][data-conversation]');
   if(top){top.close();return}
   const dismiss=child?.querySelector('.lcd-dialogue:not([hidden]) .speech-dismiss');
   if(dismiss){dismiss.click();return}
   leave();
 };
 byId('return').onclick=leave;
 window.addEventListener('pagehide',()=>{
   dialog.querySelector('iframe')?.contentWindow?.document.dispatchEvent(new Event('gf:protect'));
   leave();
 });
 const rows=byId('safeRows');
 // Never show a previous profile's collection after switching identities.
 document.addEventListener('click',e=>{if(e.target.closest('[data-go]')){rows.replaceChildren();refresh()}});
 byId('safeCheck').onclick=()=>{
   refresh();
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
   if(record&&!confirm(tr('Resume '+world+' slot '+slot+' with autosave?')))return;
   const saved=record?.snapshot?JSON.parse(record.snapshot).character:null;
   const role=resolveRole(world,p.appearance.tool,saved);
   const tool=['vuk','Zoufri'].includes(role)?'Camera':'Radio';
   const appearance={...p.appearance,tool};
   const warning=byId('warning');
   warning.textContent='';
   quiet();
   const frame=document.createElement('iframe');
   frame.title=world==='tunis'?'Love Tunis':'Love Belgrade';
   byId('label').textContent=tool+' / '+slot+' / '+(local?'Autosave':'Guest · memory only');
   drawAvatar(byId('profile').getContext('2d'),appearance,palette[p.color].analog);
   function write(value){
     if(window.gfSession!==adapter)return;
     try{
       const state=JSON.parse(value);
       const data={snapshot:value,inventory:state.items.map(item=>typeof item==='string'?item:item.id),progress:0};
       if(local)record=engine.save(...scope,data,record?.revision??0);
       else sessions.set(key,record={...data,games:checkpoints(world,state)});
     }catch{warning.textContent='Save failed. Check storage or reopen this slot before continuing.'}
   }
   const adapter={world,leave,role,guest:!local,exitKey:local?key:null,
     drawPlayer:(ctx,...args)=>drawPlayer(ctx,appearance,palette[p.color].analog,...args),
     getItem:k=>k.includes('.core.')?null:record?.snapshot??null,
     setItem:(_,v)=>write(v),removeItem:()=>{warning.textContent='Original checkpoint retained until the next autosave.'}};
   attach(adapter,p);
   frame.src='../../'+(world==='tunis'?'tunis':'arcades')+'/index.html?v=flight1#gf';
   dialog.append(frame);dialog.showModal();frame.focus();
 }
 byId('shopVisit').onclick=()=>{
   const p=identity.current;
   if(!p?.locked){status.textContent='Validate your character first.';return}
   quiet();
   const frame=document.createElement('iframe');
   frame.title='EKCCI · SpineCorteks locker';
   byId('label').textContent=p.mode==='local'?'La Marsa · Local locker':'La Marsa · Guest locker';
   byId('warning').textContent='';
   drawAvatar(byId('profile').getContext('2d'),p.appearance,palette[p.color].analog);
   attach({world:'tunis',leave,guest:p.mode!=='local'},p);
   frame.src='../../shared/walk/?city=tunis&stop=ekcci&v=fr1&shop=1#gf';
   dialog.append(frame);dialog.showModal();frame.focus();
 };
 for(const [id,world] of [['chooseBelgrade','belgrade'],['chooseTunis','tunis']]){
   const button=byId(id);
   button.textContent=world==='tunis'?'Love Tunis':'Love Belgrade';
   const roles=document.createElement('small');
   roles.style.display='block';
   roles.textContent=world==='tunis'?'Explore the coast →':'Explore the city →';
   button.append(roles);
   button.onclick=()=>{try{launch(world)}catch(e){status.textContent='Cannot open slot. '+e.message}};
 }
}

export function resolveRole(world,tool,saved){
 const pair=world==='tunis'?['Zoufreya','Zoufri']:['nika','vuk'];
 if(saved && !pair.includes(saved))throw Error('Unexpected story path');
 return saved||pair[Number(tool==='Camera')];
}
