export const persona = Object.freeze({id:'GF-CREATOR-001',version:1,name:'Girvinia_Floow',width:48,height:64,accent:'#32C96A',neon:'#00FF68'});
export function drawPersona(ctx,x=0,y=0,scale=1,frame=0){
ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
const p=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const ink='#202222',hair='#292b2b',skin='#c59b80',light='#e0b69a',shade='#916c5e',gray='#484C4B',silver='#BFC7CC',green=persona.accent;
const bob=frame%4===1?1:0;ctx.translate(0,bob);
// hair silhouette and head
p(ink,12,4,24,24);p(hair,9,10,7,22);p(hair,33,9,7,24);p(hair,15,2,18,5);p(skin,17,10,17,16);p(light,20,11,12,11);p(shade,17,21,4,4);p(skin,21,25,9,5);
// bandana and fringe
p(gray,12,5,24,6);p(silver,15,6,3,2);p(silver,23,8,3,2);p(silver,31,5,3,2);p(gray,9,8,5,5);p(gray,6,11,5,4);p(ink,17,10,5,4);p(ink,25,10,4,3);p(ink,32,10,3,6);
// headphones and face
p(silver,12,12,5,10);p(ink,13,14,3,6);p(silver,34,12,5,10);p(gray,35,14,3,6);p(ink,21,16,4,2);p(ink,29,16,4,2);p(light,27,19,2,2);p('#754b50',25,23,5,1);p(silver,33,22,1,2);
// top and arms
p(ink,16,29,19,14);p(skin,11,30,5,13);p(skin,35,30,5,13);p(shade,12,34,3,2);p(ink,12,36,2,4);p(silver,12,41,4,1);p(silver,22,30,7,1);p(green,24,32,2,3);p(skin,19,41,13,3);p(silver,36,39,2,2);
// wired recorder
p(ink,36,43,8,10);p(gray,37,44,6,8);p(green,38,45,4,2);p(silver,39,49,2,1);p(ink,35,22,1,13);p(ink,34,34,2,9);
// wide leg cargo trousers
p(ink,14,44,23,4);p(gray,11,47,15,12);p(gray,27,47,13,12);p(ink,10,50,3,9);p(ink,25,49,3,10);p('#626766',14,49,8,4);p('#626766',30,50,7,4);p(green,13,46,3,2);p(silver,23,44,3,2);
// shoes, simple walk frame
const a=frame%4===1?1:0,b=frame%4===3?1:0;p(ink,9,58-a,16,4);p(ink,28,58-b,15,4);p(silver,8,61-a,17,2);p(silver,28,61-b,16,2);p(light,15,59-a,5,1);p(light,32,59-b,5,1);
ctx.restore();}
