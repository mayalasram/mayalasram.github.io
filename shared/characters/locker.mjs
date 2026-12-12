// Stable identifiers only. Never put artist URLs, prices or player details in item data.
export const pieces=Object.freeze([
 {id:'black-heart',name:'Black Heart',display:1},
 {id:'three-thorns',name:'Three Thorns',display:2}
]);
export function lockerKey(p){
 if(!p?.locked||!['local','ephemeral'].includes(p.mode)||!p.id||!p.characterId)throw Error('Validate your character first.');
 return 'gf:locker:v1:'+p.id+':'+p.characterId;
}
export function validatePieces(items){
 if(!Array.isArray(items)||items.length>pieces.length||new Set(items).size!==items.length||
    !items.every(id=>pieces.some(item=>item.id===id)))throw Error('Invalid jewellery collection');
 return [...items];
}
export function locker(storage){
 const memory=new Map();
 function list(p){
  const key=lockerKey(p);
  const raw=p.mode==='local'?storage.getItem(key):memory.get(key);
  return raw==null?[]:validatePieces(JSON.parse(raw));
 }
 function collect(p,id){
  const key=lockerKey(p),items=list(p);
  if(items.includes(id))return items;
  const next=validatePieces([...items,id]),raw=JSON.stringify(next);
  if(p.mode==='local'){
   storage.setItem(key,raw);
   if(storage.getItem(key)!==raw)throw Error('Locker write failed');
  }else memory.set(key,raw);
  return next;
 }
 return {list,collect};
}
export function bindLocker(bag,player,valid){
 function access(){
  if(!valid())throw Error('Reopen the arcade with your character.');
 }
 return {mode:player.mode,list(){access();return bag.list(player)},collect(id){access();return bag.collect(player,id)}};
}
