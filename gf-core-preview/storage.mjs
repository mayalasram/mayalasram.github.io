// Direct entry keeps the original storage contract. Never fall back in integrated mode.
let session;
if(typeof window!=='undefined' && window.location?.hash==='#gf'){
 session=window.parent.gfSession;
 const world=window.location.pathname.includes('/tunis/')?'tunis':'belgrade';
 if(!session||session.world!==world)throw Error('Open this world through GF Core.');
 const back=document.querySelector('.back');
 back.textContent='Return to Worlds';
 back.onclick=e=>{e.preventDefault();session.leave()};
 document.querySelectorAll('a[href*="demo"]').forEach(a=>a.hidden=true);
}
export function activePlayer(){return session}
export function storage(){return session||localStorage}
