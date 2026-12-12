import {openCommunity} from '../shell/community.js?v=fr1';
const ideas=[
 ['Place','Know a place worth exploring?','Suggest a place'],
 ['Character','Who else belongs on this street?','Suggest a character'],
 ['Business','Run a shop or an organisation?','Join the map'],
 ['Artist','Make music? Share an official link for discovery.','Suggest an artist']
];
export function tip(node,world){
 let index=-1;
 const line=document.createElement('div'),copy=document.createElement('span'),action=document.createElement('button'),dismiss=document.createElement('button');
 line.className='gf-tip';dismiss.textContent='Hide tips';dismiss.type=action.type='button';
 dismiss.onclick=()=>{line.hidden=true};
 line.append(copy,action,dismiss);node.append(line);
 return ()=>{
  const [kind,message,name]=ideas[++index%ideas.length];
  copy.textContent=message;action.textContent=name;
  action.onclick=()=>openCommunity({kind,world});
 };
}
for(const b of document.querySelectorAll('[data-propose]'))b.onclick=()=>openCommunity({kind:b.dataset.propose,world:b.dataset.city||'Both'});
for(const box of document.querySelectorAll('[data-discovery]')){
 const next=tip(box,'Both');next();
 document.addEventListener('click',event=>{if(event.target.closest('[data-go="worlds"]'))next()});
}
