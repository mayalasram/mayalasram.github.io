export const item='zou-windscreen';
export const takes=[
 {hz:500,db:6,hello:'Ahla bik! Rit jninti? Lezemna zouz milliards! Aya 7ajti bik fi khedma!'},
 {hz:1250,db:9,hello:'Ahla bik! Aya 7ajti bik fi khedma! Rit jninti? Lezemna zouz milliards!'},
 {hz:2500,db:12,hello:'Ahla bik! Rit jninti? Zouz milliards lezemna! Aya, 7ajti bik fi khedma!'}
];
// The source boost and corrective bell cancel at matching centre, Q and depth.
export function verdict(take,hz,cut){
 if(hz!==take.hz)return hz<take.hz?'Sweep higher.':'Sweep lower.';
 if(cut!==take.db)return cut<take.db?'Still ringing. Cut a little more.':'Too deep. Bring back the voice.';
 return '';
}
export function award(state){
 if(state.items.includes(item))return false;
 state.items.push(item);
 return true;
}
