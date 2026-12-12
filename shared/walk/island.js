import locations from '../../tunis/worlds/djerba/locations.json?v=locker1' with {type:'json'};

// The island quest catalogue remains the sole source for names and coordinates.
// Local walks are condensed and the southern transfer skips the unbuilt coast.
export const island=new Map(locations.places.map(p=>[p.id,p]));
export const paths=[
 ['09 · Djerba · South transfer',['bay','kantara','guellala','ajim','mellita','airport']],
 ['10 · Djerba · Markets',['airport','mellita','houmt','erriadh','bourgo','midoun','temlel','tezdaine']],
 ['11 · Djerba · East coast',['houmt','sidi-mahrez','midoun','tezdaine','aghir','kantara']],
 ['12 · Djerba · Potters',['ajim','erriadh','guellala']]
];
const kinds={airport:'rail',mellita:'orchard',houmt:'market',erriadh:'lane',bourgo:'shop',midoun:'market','sidi-mahrez':'water',temlel:'lane',tezdaine:'shop',aghir:'water',guellala:'hill',ajim:'port',kantara:'bridge'};
export function addIsland(data){
 for(const [id,p] of island)data.places.set(id,{...p,island:true,kind:kinds[id],lines:[]});
 for(const [title,stops] of paths){
  const line={title,stops,index:data.lines.length};data.lines.push(line);
  for(const id of stops)data.places.get(id).lines.push(line);
 }
 return data;
}
export function stamped(id,bag,items=[]){
 if(id==='tezdaine')return items.includes('bamboo-swatch');
 const key={bourgo:'DJ01','sidi-mahrez':'DJ03',erriadh:'DJ04'}[id]||id;
 return bag?.quests?.[key]==='done'||(id==='erriadh'&&!!bag?.flags?.dj04);
}
// Separated symbols for the full-country inset. The island view uses larger labels.
export const pins={
 airport:[286,453],mellita:[313,467],houmt:[350,449],erriadh:[350,486],
 bourgo:[386,475],midoun:[417,480],'sidi-mahrez':[441,453],temlel:[441,501],
 tezdaine:[476,482],aghir:[476,518],guellala:[353,518],ajim:[288,512],kantara:[403,537]
};
export function inset(g){
 g.fillStyle='#102537';g.fillRect(264,426,230,129);
 for(let y=0;y<119;y++){
  const w=Math.floor(107*Math.sqrt(1-((y-59)/60)**2)/4)*4;
  g.fillStyle='#285150';g.fillRect(380-w,432+y,2*w,1);
 }
 g.fillStyle='#fff0cf';g.font='bold 14px monospace';g.fillText('DJERBA',273,440);
}
