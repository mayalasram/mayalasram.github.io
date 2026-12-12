import {chapters,cast} from './book.mjs';
// Required route. Addresses are scenery, never proof of a shop visit.
const addresses=[
 'trg trg dimm drugstore trg gardos zemun dorcol brankov cukarica studio trg skadarlija cetinjska blocks cukarica smed noviSad studio trg',
 'marsa hafsia gam lake marsa goulette sbs car kram barca theatre marsa marsa marine swiqa kasbah ham jend marsa marsa'
].map(line=>line.split(' '));
export const data=[
// artifact, immediate use, optional hint, mechanic
['00:17','Reverse the strip to hear a till.','Match the two marks in the reflection.','align'],
['Carbon receipt','The holes mark the mixer settings.','Take 5, 3 and 2. Tap again to remove.','sum'],
['Pulse ticket','Three holes mark three safe lanes.','Read the three heights left to right.','eq'],
['Grate key','Open the drain below the last exit.','Follow the green gaps one row at a time.','run'],
['Brass disc','Turn the disc in the cassette case.','Move around the dark tiles. The exit is at bottom right.','maze'],
['Landing photo','The bright stair spells SIDE B.','Start at the lowest numbered step.','stairs'],
['Six clicks','A bicycle wheel reveals the kitchen rhythm.','The left dial moves two marks, the right moves three.','dial'],
['Chipped plate','Read the route number underneath.','Old marks fade first. Select the largest ring first.','rings'],
['Twin cables','Connect the street to the room.','Match identical shapes. The first train is full.','pairs'],
['Call sheet','Use the beat to identify the second take.','Replay the pattern and follow the four symbols in order.','drums'],
['Take 2','Rewind the reel to find folded paper.','Choose a response. It changes what you find at dawn.','choice'],
['Paper sleeve','Unfold it to find an unnamed table.','Mirror the left half across the seam.','fold'],
['Ink signature','Its peaks form a four-bar loop.','Carry the glass around the chairs. Keep the tray level.','carry'],
['Silent bar','The pause separates three sounds.','The last beat must stay empty.','loop'],
['Three pictures','Fit the door, branch and heart into one room.','Find all three matching pairs.','memory'],
['Room print','Match the grooves inside the room.','Join the ends by rotating each ring.','groove'],
['IF · I stayed','Compare this reflection with the northern route.','Slide the three rows until their bright lines meet.','mirror'],
['IF · I left','Align both lives at the scratched word IF.','Arrange the route from the city to the last station.','route'],
['Uncut reel','The two chair scrapes finally meet.','Set the splice where the two waveforms line up.','splice'],
['An empty chair','Leave a space in your notebook for the answer.','Set the recorder down. Choose what to do with the chair.','dawn']
];
const alternate={
 2:[['The carbon copy','Ana slides a duplicate receipt under the shutter. Which three purchases balance the till?'],['The carbon copy','A receipt slips out of the glass sleeve. Balance the market till before it closes.']],
 3:[['Frequency Control','A tone is trapped in a recording of the club. Rebuild the EQ from the holes in the receipt.'],['Frequency Control','A glass rattles on the bass notes. Rebuild the EQ from the holes in the receipt.']],
 4:[['Concrete Escape','Three doorways flash in the concrete. Cross through their openings.'],['Relais Run','Merge into the three open lanes before the road splits.']],
 5:[['Underpass','At the far end of the tunnel a brass token trembles on the track.'],['Cistern','At the far end of the cistern a brass coin trembles in the water.']],
 6:[['Tower Climb','Recover the five steps of the missing photograph.'],['Harbour Hopper','Five harbour lights show the missing stair. Light them in order.']],
 7:[['Slot with no label','The tape is reversed. Turn the reel until six spokes click into place.'],['The blue fuse','A radio catches the sound of a bicycle. Tune the wheel to six clicks.']],
 8:[['Borrowed kitchen','Stack the breakfast plates before their rings disappear.'],['Old stones, new scooters','A pebble rolls across three dry rings. Follow their fading edges.']],
 10:[['The river rehearsal','Loop the taps against the sound of the river.'],['The street rehearsal','Two drums lose each other in the traffic. Bring the pattern back.']],
 12:[['The night kiosk','Fold the loose page into a sleeve. Two coastlines almost touch.'],['The paper coast','A paper boat washes up at La Marsa. Fold it along the waterline.']],
 13:[['The unclaimed table','Carry a glass between the chairs to the only unsigned table.'],['The unclaimed table','Carry tea to the empty seaside table. Do not spill it on the signature.']],
 14:[['After the last tram','Loop the tram wheels. Give the fourth bar to the room.'],['After the last train','Loop the station rhythm. Give the fourth bar to the room.']],
 15:[['A wall remembers','Three courtyards repeat in the windows. Match the fragments.'],['A wall remembers','The medina repeats in the windows. Match the fragments.']],
 16:[['The service room','The pictures form a door. Three grooves run along its inner edge.'],['The listening room','The pictures form a door. Three grooves run along its inner edge.']]
};
export function chapter(city,n){
 const side=city==='Tunis'?1:0;
 const [title,b,t,echo,clue]=chapters[n-1];
 const [name,scene]=alternate[n]?.[side]||[b,t][side];
 const [item,use,hint,kind]=data[n-1];
 return {n,title,name,scene,echo,clue,item,use,hint,kind,stop:addresses[side][n-1]};
}
export const fresh=()=>({version:1,done:0,call:null,finish:null,items:[]});
export function valid(s){
 return s?.version===1&&Number.isInteger(s.done)&&s.done>=0&&s.done<=20&&
 Array.isArray(s.items)&&s.items.length===s.done&&s.items.every((v,i)=>v===data[i][0])&&
 (s.done>=11?[0,1,2].includes(s.call):s.call===null)&&
 (s.finish===null||s.done===20&&[0,1,2].includes(s.finish));
}
export function clear(s,n,call=null){
 if(!valid(s)||n!==s.done+1||n>20)return s;
 const next={...s,done:n,items:[...s.items,data[n-1][0]],call:n===11?call:s.call};
 return valid(next)?next:s;
}
export const echoBonus=[
 [1,'zou-windscreen','The wind drops. Two scrapes, a chair each.'],
 [14,'manar-vinyl','The silent bar is on both records. The groove never stopped.'],
 [16,'bamboo-swatch','The woven seat answers the knock. The room was never empty.']
];
export function bonuses(city,n,extras=[]){
 if(city!=='Tunis'||!Array.isArray(extras))return [];
 return echoBonus.filter(([at,item])=>at===n&&extras.includes(item)).map(row=>row[2]);
}
export function key(city,role,slot){
 if(!cast[city]?.[role])throw Error('Unknown perspective');
 return 'gf.roomtone.1/'+JSON.stringify([city,role,slot]);
}
