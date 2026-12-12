import {chapter} from './score.mjs';
const status=(city,n)=>chapter(city,n).item+' · '+chapter(city,n).use;
import {acts,chapters,choices,endings,ending} from './book.mjs';
import {sides} from './sides.mjs?v=tape1';
const get=id=>document.getElementById(id);
const add=(root,tag,text)=>{const el=document.createElement(tag);el.textContent=text;root.append(el);return el};
let page=0;
const path=new URLSearchParams(location.search);
const selected=Array.from(get('who').options).findIndex(option=>option.text===path.get('as'));
if(selected>=0)get('who').selectedIndex=selected;
const start=Number(path.get('chapter'));

function role(){return get('who').selectedIndex}
function world(){return role()<2?'Belgrade':'Tunis'}
function show(index,focus=true){
 page=index;
 // Only the public chapter and canonical perspective go in a shareable link.
 const query=new URLSearchParams({chapter:index+1,as:get('who').value});
 history.replaceState(null,'','?'+query+(focus?'':location.hash));
 const target=get('scene'),[title,b,t,echo,clue]=chapters[index];
 const {name:game,scene:action}=chapter(world(),index+1);
 target.replaceChildren();
 add(target,'em',acts[Math.floor(page/5)]+' / '+(page+1)+' of 20');
 add(target,'h2',title);
 add(target,'strong',get('who').value+' · '+game);
 add(target,'p',action);
 add(target,'small',status(world(),index+1));
 if(index>0)add(target,'p','From the previous chapter · '+chapters[index-1][4]);
 add(target,'b','Echo '+(page+1));add(target,'p',echo);
 add(target,'em','Follow the clue');add(target,'p',clue);
 for(const [city,n,name,result] of sides)if(n===index+1&&(city===world()||city==='Journal')){
  const d=add(target,'details','');add(d,'summary','+ '+name);add(d,'p',result);
 }
 get('previous').disabled=!index;
 get('next').textContent=index===19?'Choose at dawn →':'Next →';
 [...get('map').children].forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 get('petal').hidden=world()!=='Tunis';
 if(focus)get('act').focus();
}
chapters.forEach(([title,b,t,echo,clue],i)=>{
 add(get('map'),'button',(i+1)+' / '+title).onclick=()=>show(i);
 if(i%5===0)add(get('both'),'h2',acts[i/5]);
 const d=add(get('both'),'details','');
 add(d,'summary',(i+1)+' · '+title);
 const row=add(d,'div','');row.className='branches';
 for(const [city,[game,text]] of [['Belgrade',b],['Tunis',t]]){
  const col=add(row,'div','');const rowData=chapter(city,i+1);
  add(col,'b',city+' · '+rowData.name);add(col,'p',rowData.scene);add(col,'em',rowData.item);add(col,'p',rowData.use);add(col,'small',rowData.hint);
 }
 add(d,'p','Echo · '+echo);add(d,'em',clue);
});
for(const [city,n,title,text] of sides){
 const d=add(get('side'),'details','');add(d,'summary',city+' / '+title);add(d,'p',text);
 add(d,'button','Return to chapter '+n).onclick=()=>{
  if(city!=='Journal'&&city!==world())get('who').selectedIndex=city==='Tunis'?2:0;
  reset();show(n-1);
 };
}
function reset(){get('ending').replaceChildren()}
get('expand').onclick=()=>{
 const open=get('expand').getAttribute('aria-expanded')!=='true';
 get('expand').setAttribute('aria-expanded',String(open));
 for(const d of get('both').querySelectorAll('details'))d.open=open;
 get('expand').textContent=open?'Close all chapters':'Open all chapters';
};
get('previous').onclick=()=>show(page-1);
get('next').onclick=()=>page===19?get('call').focus():show(page+1);
get('who').onchange=()=>{reset();show(page,false)};
choices.forEach(c=>get('call').add(new Option(c)));
for(const id of ['call','flower','answer'])get(id).oninput=reset;
endings.forEach((name,i)=>{
 add(get('options'),'button',name).onclick=()=>{
  const out=get('ending');reset();
  add(out,'h2',name+' · '+get('who').value);
  const text=ending(world(),role()%2,get('call').selectedIndex,i,get('answer').value);
  if(world()==='Tunis'&&get('flower').selectedIndex<2)text.splice(3,0,get('flower').selectedIndex?'In the shop window a single stem leans against the glass.':'A pressed petal slips from the notebook.');
  for(const line of text)add(out,'p',line);
  out.focus();
 };
});
show(Number.isInteger(start)&&start>=1&&start<=chapters.length?start-1:0,false);
