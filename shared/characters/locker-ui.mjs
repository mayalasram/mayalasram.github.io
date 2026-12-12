import {pieces,locker} from './locker.mjs';
const preview=locker(null);
const visitor={mode:'ephemeral',id:'preview',characterId:'walk',locked:true};
function current(){
 try{
  if(location.hash==='#gf'&&parent!==window&&parent.gfSession?.locker)return parent.gfSession.locker;
 }catch{/* External embeds use the temporary preview only. */}
 return {mode:'preview',list:()=>preview.list(visitor),collect:id=>preview.collect(visitor,id)};
}
function tag(root,name,text){
 const node=document.createElement(name);node.textContent=text;root.append(node);return node;
}
function icon(piece){
 const canvas=document.createElement('canvas');canvas.width=60;canvas.height=46;
 canvas.setAttribute('aria-hidden','true');canvas.style.cssText='width:60px;height:46px;image-rendering:pixelated;display:block';
 const g=canvas.getContext('2d');
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 b(0,0,60,46,'#241e30');
 for(let j=-10;j<=10;j++){
  const y=24-Math.abs(j)*2;
  b(29+j*2,y,3,3,j%2?'#b8bed2':'#fcf2ed');
  b(29+j*2,y-5,2,2,'#9796ac');
 }
 if(piece.id==='black-heart'){
  ['01100110','11111111','11111111','01111110','00111100','00011000'].forEach((row,y)=>{
   [...row].forEach((v,x)=>{if(v==='1')b(18+3*x,24+3*y,3,3,y===0||x===y-2||x===9-y||y===5?'#ff85bf':'#110e19')});
  });
  b(24,28,4,3,'#eee5ef');
 }else for(const x of [18,30,42])for(let j=0;j<4;j++)b(x-4+j,24-Math.abs(x-30)+4*j,8-2*j,4,j%2?'#d0cce5':'#fff2db');
 return canvas;
}
export function showPieces(root,ids){
 root.replaceChildren();
 root.style.cssText='display:flex;gap:8px;flex-wrap:wrap;clear:both;margin:8px 0';
 for(const piece of pieces){
  const owned=ids.includes(piece.id);
  const card=tag(root,'div','');
  card.style.cssText='background:#282330;color:#ffe6ee;padding:8px;flex:1;min-width:105px;border:1px solid '+(owned?'#32C96A':'#746876');
  card.append(icon(piece));
  tag(card,'strong',piece.name);tag(card,'div',owned?'✓ In locker':'Not collected');
 }
}
export function jewellery(root,allowed=pieces){
 const bag=current();
 const group=tag(root,'section','');
 group.style.cssText='display:block;clear:both;margin:12px 0;padding:10px;background:#1d1b26;color:#fff0db;text-align:left;font:14px/1.5 monospace';
 tag(group,'strong','SPINECORTEKS / DIGITAL LOCKER');
 tag(group,'p',bag.mode==='local'?'Free digital keepsakes · saved to Personal Safe.':bag.mode==='preview'?'Preview only · these items disappear when you leave this page.':'Guest locker · clears when the arcade reloads.');
 const tray=tag(group,'div',''),actions=tag(group,'div',''),status=tag(group,'p','');
 status.setAttribute('role','status');
 function render(ids){
  showPieces(tray,ids);actions.replaceChildren();
  for(const piece of allowed){
   const owned=ids.includes(piece.id);
   const b=tag(actions,'button',owned?'✓ '+piece.name+' collected':'Add '+piece.name+' to locker');
   b.type='button';b.disabled=owned;
   b.style.cssText='background:#37283a;color:'+(owned?'#86edaf':'#ffb7db')+';border:1px solid currentColor;padding:8px;min-height:44px;margin:4px;font:bold 14px monospace';
   b.onclick=()=>{
    try{render(bag.collect(piece.id));status.textContent=piece.name+' added. '+(bag.mode==='local'?'Open Music & Safe to inspect your locker.':'Temporary collection.')}
    catch{status.textContent='Could not save. Check storage and reopen the locker.'}
   };
  }
 }
 try{render(bag.list())}catch{status.textContent='Cannot read this locker. Existing data was left untouched.'}
 if(bag.mode==='preview'){
  const a=tag(group,'a','Keep them with a local profile → Worlds → Visit EKCCI');
  a.href=new URL('../../gf-core-preview/lab/?v=locker1&city=tunis',import.meta.url).href;
  a.style.cssText='display:block;color:#00FF68;text-decoration:underline;padding:8px';
 }
}
