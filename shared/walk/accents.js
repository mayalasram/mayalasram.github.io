// Landmarks are interpreted in pixel art. All dimensions are in scene pixels.
export function accents(art,city,place){
 const {box:b,disc:d,line:l,rand:r}=art;
 const ink='#1b2132',paper='#ffebc9',rose='#d15b72',bronze='#345358';
 const id=place.id;
 if(city==='tunis'){
  if(['hafsia','hafstreet','chaoua','swayka','attarine','zrark'].includes(id)){
   // Awnings, fabric racks, chechias and spice trays.
   for(const x of [35,171,337,422]){
    b(x,90,2,35,ink);b(x+34,90,2,35,ink);b(x,92,36,2,ink);
    for(let i=0;i<5;i++){
     const u=x+i*6+3,c=[rose,'#169392',paper,'#e49253','#78486a'][r(5)];
     if(id==='chaoua'){d(u,102,4,'#a72f49');b(u,96,2,3,ink)}
     else if(id==='attarine'){d(u,111,4,c);b(u-3,111,7,5,'#845644')}
     else{b(u,94,6,16+r(9),c);b(u+1,94,1,13,'#39274840');b(u,106,6,1,paper)}
    }
   }
  }
  if(id==='bourg'||id==='france'){
   for(const x of [125,157,188,292,323,355]){
    b(x,74,3,45,ink);d(x,72,17,'#315e59');d(x+6,68,12,'#577c5e');d(x-9,66,9,'#6d925c');
   }
   for(const x of [205,274]){b(x,72,2,46,ink);d(x,71,5,paper)}
  }
  if(id==='clock'){
   b(220,26,40,94,'#805443');
   for(let i=0;i<8;i++){
    l(220,26+i*11,259,37+i*11,'#daae67');l(259,26+i*11,220,37+i*11,'#daae67');
   }
   d(240,40,14,ink);d(240,40,12,paper);l(240,40,240,30,ink);l(240,40,247,43,ink);
   b(181,118,118,5,'#528da5');
  }
  if(id==='lif'||id==='chatt'||id==='borj'){
   for(let i=0;i<90;i++)b(137+i*2,80-Math.sin(Math.PI*i/90)*32-Math.sin(Math.PI*i/45)**2*16,2,Math.sin(Math.PI*i/90)*32+Math.sin(Math.PI*i/45)**2*16,'#425e6a');
  }
  if(id==='sbs'||id==='ham'){
   for(let j=0;j<4;j++){const x=322+34*j,y=118-j*12;b(x,y,34,120-y,paper);b(x,y,34,2,'#32638a')}
  }
 }else{
  if(id==='trg'){
   // Bronze equestrian silhouette on the square's plinth.
   b(221,89,39,31,'#bf9989');b(215,113,51,7,'#926f69');b(216,86,48,5,ink);
   b(221,62,34,12,bronze);d(224,68,7,bronze);b(249,53,7,16,bronze);b(251,51,11,6,bronze);
   for(const x of [221,227,247,252])b(x,72,3,14,bronze);
   b(234,49,7,16,bronze);d(238,46,4,bronze);l(240,51,254,46,ink);
   l(219,64,214,80,bronze);
  }
  if(['knez','obi','skadarlija','strah','cetinjska'].includes(id)){
   for(let i=0;i<270;i++)b(r(480),121+r(57),4+r(4),2,i%2?'#ffdab657':'#3924386a');
   for(const x of [32,148,327,436]){
    b(x,65,3,59,ink);b(x-7,63,17,2,ink);
    for(const a of [-5,7]){b(x+a-3,56,7,8,ink);b(x+a-2,57,5,5,paper)}
    for(let j=0;j<15;j++)d(x-7+r(16),81+r(9),2,j%2?rose:bronze);
   }
  }
  if(id==='blocks'||id==='novi'){
   b(165,4,145,15,ink);b(168,7,138,4,'#c7aa99');
   for(const x of [172,260]){
    b(x,15,43,105,'#706275');b(x,15,7,105,'#403b50');
    for(let v=20;v<118;v+=6)for(let j=0;j<5;j++)b(x+9+j*6,v,5,3,r(7)?ink:paper);
   }
  }
  if(id==='gardos'||id==='petro'||id==='noviSad'){
   for(let i=0;i<26;i++)b(240-i,3+i,1+2*i,1,'#904254');
   b(227,29,27,20,paper);d(240,39,8,ink);l(240,39,245,36,paper);l(240,39,237,33,paper);
  }
 }
}
