import {checkpoints} from './checkpoints.mjs';
const token=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s);
export function saveEngine(storage){
 const session=new Map();
 function key(p,w,g,slot){if(!p?.locked||!['local','ephemeral'].includes(p.mode)||![p.id,p.characterId,w,g,slot].every(token))throw Error('Invalid save scope or unlocked identity');return ['gf:save:v1',p.id,p.characterId,w,g,slot].join(':')}
 function validate(d,w,g,slot){if(!d||!Number.isInteger(d.progress)||d.progress<0||d.progress>100||!Array.isArray(d.inventory)||d.inventory.length>200||!d.inventory.every(token))throw Error('Invalid game data');const clean={progress:d.progress,inventory:[...d.inventory]};
 if(d.snapshot!==undefined){
   if(typeof d.snapshot!=='string'||d.snapshot.length>200000)throw Error('Invalid checkpoint size');
   const state=JSON.parse(d.snapshot,(k,v)=>{
     if(['__proto__','prototype','constructor'].includes(k))throw Error('Unsafe field');
     return v;
   });
   if(!Array.isArray(state?.items)||JSON.stringify(state.items.map(item=>typeof item==='string'?item:item.id))!==JSON.stringify(clean.inventory))throw Error('Invalid inventory');
   clean.snapshot=d.snapshot;
 }
if(g==='campaign'){
   const state=JSON.parse(d.snapshot);
   const allowed={belgrade:['nika','vuk'],tunis:['Zoufreya','Zoufri']}[w];
   if(!Array.isArray(allowed)||!['a','b'].includes(slot)||(state.character&&!allowed.includes(state.character)))throw Error('Invalid campaign');
   clean.games=checkpoints(w,state);
 }
 return clean}
 function load(p,w,g,slot){const k=key(p,w,g,slot),raw=p.mode==='local'?storage.getItem(k):session.get(k);if(raw==null)return null;const r=JSON.parse(raw);if(r.version!==1||r.scope!==k||!Number.isSafeInteger(r.revision)||r.revision<1)throw Error('Invalid save record'); return {...validate(r,w,g,slot),revision:r.revision}}
 return {load,save(p,w,g,slot,data,expected=0){const k=key(p,w,g,slot),d=validate(data,w,g,slot),old=load(p,w,g,slot);if((old?.revision??0)!==expected)throw Error('Save changed; reload before overwriting');const r={version:1,scope:k,...d,revision:expected+1};const raw=JSON.stringify(r);if(p.mode==='local')storage.setItem(k,raw);else session.set(k,raw);return {...d,revision:r.revision}},clearGuest(){session.clear()}};
}
