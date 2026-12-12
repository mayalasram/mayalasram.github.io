import {drawPersona} from './persona.mjs';
import {drawAvatar} from './avatar.mjs';
const creator={id:'GF-CREATOR-001',name:'Girvinia_Floow',accent:'#32C96A'};
// Provisional render configurations; replace with canonical sprite assets without changing routes.
const nika={id:'nika',name:'Nika',accent:'#C77D9F',look:{hair:'Long',top:'Hoodie',accessory:'Headphones',companion:'Hidden'},prop:'radio'};
const vuk={id:'vuk',name:'Vuk',accent:'#649AC4',look:{hair:'Short',top:'Jacket',accessory:'None',companion:'Hidden'},prop:'camera'};
const entries={welcome:'Welcome to my universe. Find your own frequency.',worlds:'Choose a city. Your journey is yours.',lab:'Experiment with the creative systems behind this world.',trace:'Leave a trace or broadcast your signal.',identity:'Choose how you want to enter.',studio:'Make this character your own.',culture:'Discover records and keep your musical memories.',passport:'Keep a copy of your journey.'};
export function guideFor(route,context=null){if(context)return null;return Object.hasOwn(entries,route)?{...creator,message:entries[route]}:null;}
export function renderGuide(ctx,g){ctx.clearRect(0,0,48,64);if(g.id===creator.id){drawPersona(ctx);return}drawAvatar(ctx,g.look,g.accent);const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};r(32,42,12,9,'#202222');r(33,43,10,7,'#484C4B');if(g.prop==='radio'){r(40,35,1,8,'#BFC7CC');r(34,44,5,2,g.accent);r(40,46,2,3,'#BFC7CC')}else{r(35,44,6,5,'#BFC7CC');r(36,45,4,3,'#202222');r(34,40,5,3,'#484C4B')}}
export function mountGuide(root){const canvas=root.querySelector('canvas'),name=root.querySelector('[data-guide-name]'),message=root.querySelector('[data-guide-message]');return route=>{const g=guideFor(route);root.hidden=!g;if(!g)return;name.textContent=g.name;name.style.color=g.accent;message.textContent=g.message;canvas.setAttribute('aria-label',g.name+' pixel portrait');renderGuide(canvas.getContext('2d'),g)}}
