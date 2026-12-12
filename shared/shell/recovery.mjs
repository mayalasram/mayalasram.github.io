// A separate browser-local checkpoint. Never write through the campaign adapter
// until the player explicitly requests a save.
export function recovery(storage,key){
 const id='gf:exit:v1:'+key;
 function read(){
  const raw=storage.getItem(id);
  if(!raw)return null;
  const entry=JSON.parse(raw);
  if(entry.scope!==key||typeof entry.snapshot!=='string'||!Array.isArray(JSON.parse(entry.snapshot)?.items))throw Error('Invalid backup');
  return entry;
 }
 function write(snapshot,base){
  if(!Array.isArray(JSON.parse(snapshot)?.items))throw Error('Invalid snapshot');
  const previous=read();
  if(previous&&previous.snapshot===snapshot&&previous.base===base)return;
  if(previous&&previous.snapshot!==snapshot)storage.setItem(id+':prior',JSON.stringify(previous));
  const raw=JSON.stringify({scope:key,snapshot,base,at:Date.now()});
  storage.setItem(id,raw);
  if(storage.getItem(id)!==raw)throw Error('Backup unavailable');
 }
 return {read,write};
}
