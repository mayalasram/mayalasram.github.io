// Launch after acknowledgement, so timed challenges never run behind help.
export function brief(goal,start){
 if(document.querySelector('.gf-brief'))return;
 const d=document.createElement('dialog');d.className='gf-brief';
 const h=document.createElement('h2'),p=document.createElement('p'),b=document.createElement('button');
 h.textContent='Your goal';p.textContent=goal;b.textContent='OK';b.type='button';
 d.setAttribute('aria-labelledby','brief-title');h.id='brief-title';
 d.append(h,p,b);document.body.append(d);
 d.oncancel=e=>e.preventDefault();
 d.onkeydown=e=>e.stopPropagation();
 b.onclick=()=>{d.close();d.remove();start()};
 d.showModal();b.focus();
}
