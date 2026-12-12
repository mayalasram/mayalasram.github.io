import test from 'node:test';
import assert from 'node:assert/strict';
import {make,step,target,games} from './motion.mjs';

function path(s){
 const [tx,ty]=s.path[s.score],queue=[[s.col,s.row]],seen=new Set();
 for(const [x,y,first] of queue){
  if(x===tx&&y===ty)return {[first]:true,guard:true};
  if(seen.has(y*11+x))continue;
  seen.add(y*11+x);
  for(const [dx,dy,key] of [[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]){
   if(s.map[y+dy][x+dx]!== '#')queue.push([x+dx,y+dy,first||key]);
  }
 }
 throw Error('Disconnected map');
}
function controls(s){
 switch(s.mode){
 case 'jump':{
  const i=Math.min(4,s.score),[x,,w]=s.ledges[i];
  const dest=s.score===5?460:x+w/2;
  return {right:s.x<dest-6,left:s.x>dest+8,press:s.floor===i-1&&s.floor>=0&&s.x>=s.ledges[s.floor][0]+s.ledges[s.floor][2]/2-4};
 }
 case 'till':{
  const a=s.drops.find(d=>[2,3,5].includes(d.v));
  return a?{right:a.x>s.x,left:a.x<s.x,action:true}:{};
 }
 case 'duel':return {right:s.foe-s.x>45,guard:s.wind>0,press:s.stun>0};
 case 'beat':return {press:Math.abs(.98*s.t-s.beats[s.score])<.009};
 case 'memory':return s.index===[0,3,1,4,2,5][2*s.score+s.open.length]?{press:true}:{right:true};
 case 'walk':case 'route':case 'carry':return path(s);
 case 'dawn':return {action:true};
 default:{
  const dx=target(s)-s.pos;
  return {right:dx>.01,left:dx<-.01,action:s.ready&&Math.abs(dx)<.05};
 }
 }
}
for(const [i,mode] of games.entries())if(mode!=='choice')test('Finish '+(i+1)+' · '+mode,()=>{
 for(const call of i===11?[0,1,2]:[null]){
  const s=make(i+1,call);
  for(let tick=0;tick<4500&&!s.win&&!s.lost;tick++)step(s,controls(s),1/90);
  assert.ok(s.win,JSON.stringify([s.x,s.y,s.score,s.floor,s.life,s.t]));
 }
});
test('Missed jumps and an unguarded duel end the take',()=>{
 for(const n of [4,9]){
  const s=make(n);
  for(let i=0;i<1200;i++)step(s,{right:true},1/90);
  assert.ok(s.lost);
 }
});
test('Call sheet asks for four strikes and the next loop leaves a rest',()=>{
 assert.equal(make(10).beats.length,4);
 assert.ok(!make(14).beats.includes(4));
});
