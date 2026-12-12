// Development export only. Run from the repo root with @napi-rs/canvas installed.
// Use the Journal's actual first frame, including the creator and the local casts.
const {createCanvas}=require('@napi-rs/canvas');
const {writeFileSync}=require('node:fs');
const nodes={};
for(const [id,w,h] of [['roof',480,176],['booth',162,72],['lettering',113,34],['tunis',256,115],['belgrade',256,115]])nodes[id]=createCanvas(w,h);
global.window={};
global.matchMedia=()=>({matches:true,addEventListener(){}});
global.document={createElement:()=>createCanvas(1,1),getElementById:id=>nodes[id]??={addEventListener(){}},querySelectorAll:()=>[],addEventListener(){}};
(async()=>{
 await import('./scenes.mjs');
 const out=createCanvas(1200,630),g=out.getContext('2d');
 g.imageSmoothingEnabled=false;
 g.fillStyle='#171b28';g.fillRect(0,0,1200,630);
 g.drawImage(nodes.roof,0,-14,1200,440);
 const fade=g.createLinearGradient(0,0,800,0);
 fade.addColorStop(0,'#111522ef');fade.addColorStop(.55,'#151724aa');fade.addColorStop(1,'#17192700');
 g.fillStyle=fade;g.fillRect(0,0,800,414);
 g.drawImage(nodes.lettering,79,121,565,170);
 g.font='bold 24px "DejaVu Sans Mono"';g.fillStyle='#ffb4bf';g.fillText('●  GIRVINIA_FLOOW PRESENTS',81,88);
 g.fillStyle='#fff2d5';g.font='bold 28px "DejaVu Sans Mono"';g.fillText('Two cities share a frequency.',80,338);
 g.fillStyle='#171b28';g.fillRect(0,398,1200,232);
 for(const [city,x] of [['tunis',0],['belgrade',604]]){
  g.drawImage(nodes[city],0,17,256,98,x,406,596,228);
  g.fillStyle='#171b28';g.fillRect(x,406,258,40);
  g.fillStyle=city==='tunis'?'#ffabbc':'#00FF68';g.font='bold 24px "DejaVu Sans Mono"';g.fillText('LOVE '+city.toUpperCase(),x+18,434);
 }
 writeFileSync('journal/arcades-rooftop-v1.png',out.toBuffer('image/png'));
})();
