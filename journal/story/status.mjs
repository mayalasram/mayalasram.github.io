// Presence in the campaign source, independent of the proposed narrative links.
// Keys are reading positions, never save IDs.
const existing={
 Belgrade:{
  2:'Baka Zora’s kiosk errand is an optional game.',
  3:'Marko’s mixer and the original DIMM Echo are in the game.',
  4:'Concrete Escape and Mila’s key are in the game.',
  5:'The underpass, Mila and the token exist.',
  6:'Tower Climb and the landing photograph exist.',
  10:'Petar and the battery exist. The river loop is proposed.',
  11:'The studio call has three choices. It does not settle the relationship.',
  16:'The service room and candle exist.',
  17:'The route to Smederevo is walkable. The reflection puzzle is proposed.',
  18:'The route to Novi Sad is walkable. The exhibition puzzle is proposed.'
 },
 Tunis:{
  1:'The tea glass exists. The reflection puzzle is proposed.',
  3:'Gammarth’s club ticket and mixer are in the game.',
  4:'Relais Run is in the game.',
  5:'The cistern, Sami and the coin exist.',
  6:'Harbour Hopper and five pieces of gear exist.',
  7:'The radio fuse exists. The tuning sequence is proposed.',
  8:'The pebble exists. The groove puzzle is proposed.',
  9:'The ticket exists. The second train is proposed.',
  10:'The street performance and courtyard chase exist.',
  12:'The flower shop and bouquet game exist.',
  13:'Delivery, terrace access and the spare flower choice exist.',
  14:'Sunset Sessions is in the game.',
  15:'The three invented murals and their journal entries exist.',
  16:'The pottery game and Guellala stamp exist.',
  17:'The route to Hammamet is walkable. The reflection puzzle is proposed.',
  18:'The route to Jendouba is walkable. The station puzzle is proposed.'
 }
};
export function status(city,n){
 if(n===20)return 'Story Room only · try all three endings below.';
 return existing[city]?.[n]?'In the build · '+existing[city][n]:'Proposed scene · read the sequence here.';
}
