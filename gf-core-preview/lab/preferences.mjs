const key='gf.journal.audio.v1';
export function readPreferences(storage){try{const p=JSON.parse(storage.getItem(key));return {enabled:p?.enabled===true,volume:Number.isFinite(p?.volume)?Math.max(0,Math.min(1,p.volume)):.2}}catch{return {enabled:false,volume:.2}}}
export function writePreferences(storage,p){try{storage.setItem(key,JSON.stringify({enabled:p.enabled===true,volume:Number.isFinite(p.volume)?Math.max(0,Math.min(1,p.volume)):.2}));return true}catch{return false}}
