import {translate} from './lang.mjs?v=easy2';
const root=document.documentElement,cache=new WeakMap();
let lang=root.lang==='fr'?'fr':'en';
try{const saved=localStorage.getItem('maja-lang');if(saved==='fr'||saved==='en')lang=saved}catch{}
try{if(location.hash==='#gf'&&parent!==window)lang=parent.document.documentElement.lang}catch{}
const attributes=['aria-label','title','placeholder','alt'];
function apply(node,attr){
 const value=attr?node.getAttribute(attr):node.data;
 if(!value?.trim())return;
 let saved=cache.get(node);
 if(!saved){saved=new Map();cache.set(node,saved)}
 const last=saved.get(attr);
 const source=last?.out===value?last.source:value;
 const out=translate(source,lang);
 if(out===value)return;
 saved.set(attr,{source,out});
 if(attr)node.setAttribute(attr,out);else node.data=out;
}
function paint(node){
 if(node.nodeType===3){
  if(!node.parentElement||node.parentElement.closest('script,style,textarea,[translate=no],[data-i18n],[data-i18n-html],.lang'))return;
  if(node.parentElement.tagName==='OPTION'&&!node.parentElement.hasAttribute('value'))node.parentElement.value=node.parentElement.value;
  apply(node,null);return;
 }
 if(node.nodeType!==1||node.matches('script,style,textarea[translate=no],[translate=no]'))return;
 for(const attr of attributes)if(node.hasAttribute(attr))apply(node,attr);
 if(node.tagName!=='TEXTAREA')for(const child of node.childNodes)paint(child);
}
const observer=new MutationObserver(changes=>{
 for(const change of changes){
  if(change.type==='attributes')apply(change.target,change.attributeName);
  else if(change.type==='characterData')paint(change.target);
  else for(const node of change.addedNodes)if(node.isConnected)paint(node);
 }
});
const bar=document.createElement('div');
bar.className='gf-language';bar.setAttribute('role','group');bar.setAttribute('aria-label','Language');
for(const code of ['en','fr']){
 const b=document.createElement('button');b.type='button';b.lang=code;b.translate=false;b.textContent=code.toUpperCase();
 b.title=code==='fr'?'Français':'English';
 b.onclick=()=>{
  if(window.majaApplyLang)window.majaApplyLang(code);
  else {try{localStorage.setItem('maja-lang',code)}catch{} switchTo(code)}
 };
 bar.append(b);
}
function switchTo(code){
 observer.disconnect();lang=code==='fr'?'fr':'en';root.lang=lang;
 for(const b of bar.children)b.setAttribute('aria-pressed',String(lang===b.lang));
 paint(root);
 observer.observe(root,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:attributes});
 document.dispatchEvent(new CustomEvent('gf-language',{detail:lang}));
}
const host=document.querySelector('[data-language-host],.mast .controls,#hubNav,body[data-world] header,.walk-page nav');
if(host)host.prepend(bar);else document.body.prepend(bar);
document.addEventListener('maja-lang',e=>switchTo(e.detail.lang));
window.addEventListener('storage',e=>{if(e.key==='maja-lang')switchTo(e.newValue)});
switchTo(lang);
