// Each row is a bidirectional walk. Repeated IDs are junctions, never duplicate places.
// id | name | visual motif | optional local game entrance. Distances are compressed.
const tunis=[
 ['01  ·  The main avenue',`
kasbah|Place de la Kasbah|square
kasbarue|Rue de la Kasbah|lane
tribunal|Rue du Tribunal|lane
arous|Rue Sidi Ben Arous|cafe
zitouna|Mosquée Zitouna|tower
jemaa|Rue Jamaa Ez Zitouna|market
bhar|Bab Bhar|gate
france|Avenue de France|avenue
ind|Place de l’Indépendance|square
paris|Café de Paris|cafe
theatre|Théâtre municipal|theatre
bourg|Avenue Habib Bourguiba|avenue
clock|Horloge de Tunis|clock
marine|Tunis Marine|rail`],
 ['02  ·  Hafsia / El Hafseya',`
tribunal
pacha|Rue du Pacha|lane
hafstreet|Rue de la Hafsia|market
hafsia|Hafsia · El Hafseya|market
swiqa|Bab Souika|gate
halfa|Place Halfaouine|cafe
saadoun|Bab Saadoun|gate`],
 ['03  ·  Medina backstreets',`
pacha
ramdhane|Rue du Divan|square
arous
chaoua|Souk des Chéchias|market
attarine|Souk El Attarine|market
mrabet|Café El M’Rabet|cafe
zitouna
berka|Souk El Berka|market
bey|Tourbet El Bey|lane
jedid|Bab Jedid|gate
jazira|Rue El Jazira|lane
market|Marché central|market
gaulle|Rue Charles de Gaulle|avenue
france`],
 ['04  ·  From the park to the station',`
manar|El Manar|avenue
park|Parc du Belvédère|park
laf|Lafayette|avenue
eddisco|Eddisco Records|shop
liberte|Avenue de la Liberté|avenue
passage|Le Passage|rail
thameur|Jardin Habib Thameur|park
marseille|Rue de Marseille|cafe
bourg
carthage|Avenue de Carthage|avenue
barca|Place Barcelone|rail
market`],
 ['05  ·  The old walls',`
swiqa
swayka|Place Bab Souika|market
hafsia
carte|Rue de la Commission|lane
bhar
zrark|Rue des Teinturiers|market
jazira
dzira|Place El Jazira|gate
barca`],
 ['06  ·  Gulf of Tunis',`
marine
lake|Les Berges du Lac|water
aouina|L’Aouina|blocks|T08
goulette|La Goulette|port|GLT
kram|Le Kram|rail|KRM
car|Carthage|ruins|CAR
sbs|Sidi Bou Saïd|hill|SBS
marsa|La Marsa|water|LMS
ekcci|EKCCI · La Marsa|shop
gam|Gammarth|pine|T01`],
 ['07  ·  Radès → Hammamet',`
barca
jelloud|Jebel Jelloud|rail
megrine|Mégrine|avenue
rades|Radès|port
meliane|Oued Méliane|bridge
zahra|Ezzahra|water
bou|Boukornine|pine
lif|Hammam Lif|water
chatt|Hammam Chott|pine
borj|Borj Cédria|water
grom|Grombalia|orchard
arg|Bou Argoub|orchard
bir|Bir Bou Regba|rail
ham|Hammamet · Medina|gate
bay|Hammamet · Seafront|water`],
 ['08  ·  Northwest → Jendouba',`
saadoun
bardo|Le Bardo|square
manouba|La Manouba|park
morn|Mornaguia|field
mejez|Medjez el-Bab|bridge
beja|Béja|hill
salem|Bou Salem|field
jend|Jendouba|orchard`]
];
const belgrade=[
 ['01  ·  The pedestrian spine',`
danube|Danube riverside|water
fort|Belgrade Fortress|gate
kalemegdan|Kalemegdan|park
paris|Pariska|avenue
library|Biblioteka grada|theatre
knez|Knez Mihailova|avenue
sanu|SANU|theatre
ruski|Ruski Car · corner|cafe
trg|Trg Republike|square|trg
kolar|Kolarčeva|avenue
terazije|Terazije|clock
moskva|Hotel Moskva · Café|cafe
kralja|Kralja Milana|avenue
slavija|Slavija|square`],
 ['02  ·  Dorćol / river stairs',`
trg
vasina|Vasina|avenue
student|Studentski trg|park
uzun|Uzun Mirkova|lane
kraljap|Kralja Petra|lane
cara|Cara Dušana|rail
dorcol|Dorćol|cafe
marina|Dorćol Marina|port
danube`],
 ['03  ·  Cobblestones & courtyards',`
dorcol
strah|Strahinjića Bana|cafe
dobra|Dobračina|lane
jovan|Jovanova|lane
skadarlija|Skadarlija|cafe
bajloni|Bajloni market|market
cetinjska|Cetinjska|lane
dimm|DIMM|club|dimm
maked|Makedonska|theatre
trg`],
 ['04  ·  The old town slope',`
paris
sabor|Saborna crkva|tower
kosa|Kosančićev Venac|lane
stairs|Velike stepenice|lane
port|Beton Hala|port
savamala|Savamala|club
karad|Karađorđeva|rail
zeleni|Zeleni Venac|market
priz|Prizrenska|lane
terazije`],
 ['05  ·  Market to the gardens',`
zeleni
obi|Obilićev venac|cafe
ruski
student
sanu
kraljap
sabor`],
 ['06  ·  Across the Sava',`
savamala
brankov|Brankov Bridge|bridge
usce|Ušće|park
novi|Novi Beograd|blocks
blocks|Brutalist blocks|blocks
adaBridge|Ada Bridge|bridge
ada|Ada Ciganlija|water
banovo|Banovo Brdo|hill
cukarica|Čukarica|park|cukarica
studio|Studio · game location|theatre|studio-reception`],
 ['07  ·  Danube → Smederevo',`
bajloni
palilula|Palilula|avenue
drugstore|Drugstore|club|drugstore
zvez|Zvezdara|pine
mali|Mali Mokri Lug|hill
kal|Kaluđerica|blocks
bolec|Boleč|field
rit|Ritopek|orchard
groc|Grocka|water
bres|Brestovik|orchard
ore|Orešac|water
smed|Smederevo Fortress|gate
quay|Smederevo · Danube quay|water`],
 ['08  ·  North → Novi Sad',`
usce
zemun|Zemun|water|zemun
gardos|Gardoš|tower|gardos
bata|Batajnica|rail
nova|Nova Pazova|field
stara|Stara Pazova|square
ind|Inđija|rail
bes|Beška|field
marad|Čortanovci|orchard
karl|Sremski Karlovci|hill
petro|Petrovaradin|gate
noviSad|Novi Sad · Trg slobode|square`]
];

function build(rows){
 const places=new Map();
 const lines=rows.map(([title,text],index)=>{
  const stops=text.trim().split('\n').map(row=>{
   const [id,name,kind,game]=row.split('|');
   if(name)places.set(id,{id,name,kind,game,lines:[]});
   return id;
  });
  return {title,stops,index};
 });
 for(const line of lines)for(const id of line.stops)places.get(id).lines.push(line);
 return {places,lines};
}
import {addIsland} from './island.js';
export const cities={tunis:addIsland(build(tunis)),belgrade:build(belgrade)};
