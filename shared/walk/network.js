import {gfLabel} from '../locale/lang.mjs';
// Deliberately schematic. Centre enlarged, intercity sections shortened.
import {pins,inset} from './island.js';
export const layouts={
 tunis:{
 ...pins,kasbah:[125,246],kasbarue:[173,237],tribunal:[210,220],arous:[263,234],zitouna:[285,286],jemaa:[325,278],bhar:[375,264],france:[445,264],ind:[505,264],paris:[547,264],theatre:[585,264],bourg:[630,264],clock:[694,264],marine:[752,264],
 pacha:[210,166],hafstreet:[272,166],hafsia:[338,166],swiqa:[293,111],halfa:[267,65],saadoun:[195,64],
 ramdhane:[249,196],chaoua:[217,266],attarine:[217,300],mrabet:[248,306],berka:[258,347],bey:[256,399],jedid:[226,452],jazira:[370,411],market:[446,362],gaulle:[445,309],
 manar:[407,39],park:[522,30],laf:[553,81],eddisco:[589,107],liberte:[547,133],passage:[492,159],thameur:[490,204],marseille:[630,201],carthage:[630,337],barca:[565,396],
 swayka:[363,110],carte:[376,212],zrark:[374,329],dzira:[476,397],
 lake:[788,207],aouina:[828,149],goulette:[879,205],kram:[895,167],car:[907,129],sbs:[918,84],marsa:[874,48],ekcci:[842,72],gam:[806,36],
 jelloud:[640,424],megrine:[691,385],rades:[748,359],meliane:[793,382],zahra:[843,391],bou:[884,413],lif:[901,463],chatt:[864,506],borj:[810,524],grom:[747,524],arg:[692,524],bir:[641,524],ham:[577,524],bay:[521,524],
 bardo:[140,65],manouba:[88,83],morn:[53,153],mejez:[53,221],beja:[53,307],salem:[53,396],jend:[53,501]
 },
 belgrade:{
 danube:[434,55],fort:[361,79],kalemegdan:[325,129],paris:[347,178],library:[383,216],knez:[422,247],sanu:[459,274],ruski:[519,324],trg:[591,310],kolar:[619,361],terazije:[643,408],moskva:[678,443],kralja:[724,489],slavija:[772,528],
 vasina:[546,276],student:[501,237],uzun:[452,198],kraljap:[406,162],cara:[468,130],dorcol:[565,108],marina:[545,54],
 strah:[611,148],dobra:[561,184],jovan:[594,215],skadarlija:[652,244],bajloni:[713,193],cetinjska:[713,249],dimm:[709,307],maked:[650,309],
 sabor:[317,231],kosa:[318,291],stairs:[269,265],port:[227,239],savamala:[265,354],karad:[311,408],zeleni:[423,406],priz:[544,406],obi:[455,353],
 brankov:[198,333],usce:[155,261],novi:[94,314],blocks:[51,374],adaBridge:[106,410],ada:[159,452],banovo:[202,498],cukarica:[275,521],studio:[354,521],
 palilula:[767,178],drugstore:[803,114],zvez:[855,120],mali:[884,166],kal:[903,211],bolec:[907,254],rit:[907,298],groc:[907,347],bres:[907,391],ore:[907,433],smed:[907,478],quay:[907,527],
 zemun:[103,215],gardos:[55,186],bata:[49,128],nova:[57,63],stara:[115,48],ind:[170,48],bes:[221,48],marad:[273,48],karl:[317,32],petro:[385,29],noviSad:[463,22]
 }
};
const labels={
 tunis:['kasbah','zitouna','bhar','marine','hafsia','swiqa','manar','park','passage','barca','market','gam','sbs','rades','lif','borj','ham','jend','beja','bardo','bourg'],
 belgrade:['trg','knez','kalemegdan','dorcol','bajloni','savamala','terazije','slavija','ada','blocks','zemun','groc','smed','noviSad','karl','drugstore','studio','zeleni']
};
export const colors=['#ffc885','#ff94af','#a9a2ff','#83d7ef','#d2dc91','#65dfc7','#f78664','#32C96A','#68e7d7','#ffb47d','#75c5f7','#f995be'];
export function network(g,city,data,line,place,won=()=>false){
 const points=layouts[city];
 g.fillStyle='#191e2b';g.fillRect(0,0,960,560);
 g.fillStyle='#303646';
 for(let x=0;x<960;x+=12)for(let y=0;y<560;y+=12)g.fillRect(x,y,2,2);
 // Concrete blocks and the two cities’ distinct horizons behind the routes.
 g.fillStyle='#242d3b';
 for(let i=0;i<78;i++){
  const x=i*13,h=8+(i*31)%43;
  g.fillRect(x,560-h,11,h);
  if(city==='tunis'&&i%4===0)g.fillRect(x+3,555-h,5,5);
  for(let j=0;j<h-5;j+=8){g.fillStyle=j%3?'#404559':'#665262';g.fillRect(x+2,563-h+j,3,3);g.fillStyle='#242d3b'}
 }
 g.font='bold 15px monospace';g.fillStyle='#32C96A';
 g.fillText(city==='tunis'?'TN / 01':'BG / 02',16,24);
 function path(ids,color,size){
  g.beginPath();ids.forEach((id,i)=>g[i?'lineTo':'moveTo'](...points[id]));
  g.strokeStyle=color;g.lineWidth=size;g.stroke();
 }
 function dot(id,r,c){
  g.fillStyle=c;g.beginPath();g.arc(...points[id],r,0,Math.PI*2);g.fill();
 }
 if(city==='tunis')inset(g);
 g.lineJoin='round';
 for(const a of [...data.lines.filter(a=>a!==line),line]){
  path(a.stops,'#12141d',10);path(a.stops,colors[a.index],a===line?7:4);
 }
 for(const p of data.places.values()){
  dot(p.id,p.lines.length>1?10:7,'#12141d');
  dot(p.id,p.lines.length>1?7:4,p.game?'#00FF68':'#fff1d2');
 }
 dot(place.id,13,'#00FF68');dot(place.id,8,'#11151e');dot(place.id,4,'#fff');
 g.font='bold 15px monospace';
 for(const id of labels[city]){
  const [x,y]=points[id],name=data.places.get(id).name.split(' · ')[0].replace('Avenue Habib ','').replace('Smederevo Fortress','Smederevo');
  const w=g.measureText(name).width+8,a=Math.max(0,Math.min(960-w,x-w/2)),v=y<33?y+11:y-30;
  g.fillStyle='#12141ded';g.fillRect(a,v,w,18);g.fillStyle=id===place.id?'#00FF68':'#faf1da';gfLabel(g, name,a+4,v+14);
 }
 for(const p of data.places.values())if(p.game||p.id==='hafsia'||p.id==='manar'||p===place){
  const [x,y]=points[p.id];badge(g,x>919?x-34:x+9,y>532?y-18:y+3,won(p));
 }
}

// Open shackle = accessible. The tick is reserved for a recorded win.
export function badge(g,x,y,done){
 g.save();g.translate(x,y);g.fillStyle='#141721';g.fillRect(-2,-2,done?30:18,20);
 g.fillStyle=done?'#00FF68':'#fff1d2';
 for(const rect of [[0,7,11,8],[5,1,2,7],[6,0,8,2],[12,1,2,4]])g.fillRect(...rect);
 g.fillStyle='#141721';g.fillRect(4,9,3,4);
 if(done){
  g.strokeStyle='#00FF68';g.lineWidth=3;g.beginPath();g.moveTo(14,10);g.lineTo(18,14);g.lineTo(26,5);g.stroke();
 }
 g.restore();
}
