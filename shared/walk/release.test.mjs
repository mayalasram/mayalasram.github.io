import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {composeWalk,texture} from './sound.js';
import {moveFeet} from './footpath.js';
import {vignette} from '../render/vignettes.js';

test('Journal share metadata resolves to one real 1200 by 630 PNG without scripts',()=>{
 const html=readFileSync('journal.html','utf8').split('</head>')[0];
 const file='journal/arcades-rooftop-v1.png',url='https://mayalasram.github.io/'+file;
 for(const name of ['og:image','og:image:secure_url','twitter:image']){
  assert.equal(html.split('"'+name+'"').length,2);
  assert.ok(html.includes('"'+name+'" content="'+url+'"'));
 }
 const png=readFileSync(file);
 assert.equal(png.readUInt32BE(0),0x89504e47);
 assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
 assert.ok(html.includes('summary_large_image'));
});
test('Shop walls, steps and tables block side entry while leaving a usable route',()=>{
 const place={kind:'cafe'},gap={x:245,radius:14};
 assert.deepEqual(moveFeet(place,false,gap,245,125,245,95),[245,103]);
 assert.deepEqual(moveFeet(place,false,gap,245,114,260,114),[245,114]);
 assert.deepEqual(moveFeet(place,true,null,180,153,180,123),[180,142]);
 assert.deepEqual(moveFeet(place,false,gap,120,145,120,113),[120,136]);
 assert.deepEqual(moveFeet(place,false,gap,240,160,245,151),[245,151]);
});
test('Both cities generate five distinct, bounded stereo textures with quiet joins',()=>{
 const signatures=new Set();
 for(const city of ['tunis','belgrade'])for(const kind of ['water','park','avenue','market','cafe']){
  const channels=[new Float32Array(176400),new Float32Array(176400)];
  composeWalk({sampleRate:22050,getChannelData:i=>channels[i]},city,'demo',texture(kind,kind==='cafe'));
  let energy=0,difference=0;
  channels[0].forEach((v,i)=>{
   assert.ok(Math.abs(v)<1&&Math.abs(channels[1][i])<1);
   energy+=v*v;difference+=Math.abs(v-channels[1][i]);
  });
  assert.ok(energy>1&&difference>1);
  signatures.add(energy);assert.equal(Math.abs(channels[0][0])+Math.abs(channels[0].at(-1)),0);
 }
 assert.equal(signatures.size,10);
});
test('All five activity and Echo illustrations draw valid canvas commands',()=>{
 let n=0;
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(...args){assert.ok(args.every(Number.isFinite));n++}};
 globalThis.document={createElement:()=>({style:{},setAttribute(){},getContext:()=>ctx})};
 for(const scene of ['kiosk','tone','flower','belgrade-mix','tunis-mix']){
  n=0;vignette(scene);assert.ok(n>100);
 }
});
