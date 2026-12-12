// Keep the original selects as the single source of truth for previews and saves.
export const steps=['tool','skin','hair','hairColor','top','bottom','shoes','accessory','companion','family','identityColor'];
export function studioSteps(fields,labels){
 const get=id=>document.getElementById(id);
 const controls={...fields,family:get('family'),identityColor:get('identityColor')};
 const titles={...labels,tool:'How do you explore?',family:'Your visual signature',identityColor:'Your color'};
 const edit=document.querySelector('#avatarStudio .edit');
 const hints=edit.querySelectorAll('.tip');
 const heading=get('stepTitle'),choices=get('stepChoices'),back=get('stepBack'),next=get('stepNext');
 let index=0;
 function update(){
  const key=steps[index],select=controls[key];
  if(key!=='identityColor')for(const b of choices.children)b.setAttribute('aria-pressed',String(b.value===select.value));
  get('toolHint').textContent=fields.tool.value==='Radio'?'Radio · Listen for hidden sounds.':'Camera · Find clues in the frame.';
 }
 function show(n,focus=true){
  index=n;
  const key=steps[n],select=controls[key];
  get('stop').click();
  get('stepNumber').textContent=n?(n+' / '+(steps.length-1)):'Your adventure';
  get('stepProgress').hidden=n===0;get('stepProgress').value=n;
  heading.textContent=titles[key];
  for(const [name,control] of Object.entries(controls))control.parentElement.hidden=name!=='identityColor'||key!==name;
  get('toolHint').hidden=n!==0;
  hints[0].hidden=n!==0;
  get('familyRule').hidden=!['identityColor','family'].includes(key);
  get('play').hidden=get('stop').hidden=key!=='family';
  get('familyHint').hidden=key!=='family';
  choices.replaceChildren();
  if(key!=='identityColor')for(const opt of select.options){
   const b=document.createElement('button');b.type='button';b.value=opt.value;
   b.textContent=opt.dataset.original||opt.text;b.disabled=select.disabled;
   b.onclick=()=>{select.value=b.value;select.dispatchEvent(new Event('change'));update()};
   choices.append(b);
  }
  back.hidden=n===0;next.hidden=n===steps.length-1;
  next.textContent=n===0?'Customize my look →':'Next →';
  update();
  if(focus){
   heading.focus({preventScroll:true});
   get('avatarStudio').scrollIntoView({block:'start'});
  }
 }
 next.onclick=()=>show(index+1);
 back.onclick=()=>show(index-1);
 return ()=>show(0,false);
}
