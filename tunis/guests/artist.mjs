// Independent discovery. No request to SoundCloud until the player opts in.
const profile='https://soundcloud.com/user571648850';
export function artistCard(room,quiet){
 const fr=document.documentElement.lang==='fr';
 const card=document.createElement('div'),visit=document.createElement('a'),load=document.createElement('button');
 const panel=document.createElement('div');
 visit.href=profile;visit.target='_blank';visit.rel='noopener noreferrer';visit.style.color='#00ff68';
 visit.textContent='Hédi · SoundCloud ↗';
 const listen=fr?'Écouter sur place':'Listen here';
 load.type='button';load.textContent=listen;
 card.append(visit,document.createTextNode('  '),load,panel);room.append(card);
 function stop(){panel.replaceChildren();load.textContent=listen}
 load.onclick=()=>{
  if(panel.firstChild){stop();return}
  quiet();
  const frame=document.createElement('iframe');
  frame.title='Hédi · SoundCloud';frame.width='100%';frame.height='190';frame.style.border='0';
  frame.referrerPolicy='no-referrer';
  frame.src='https://w.soundcloud.com/player/?'+new URLSearchParams({url:profile,auto_play:'false',color:'32C96A',show_comments:'false',show_reposts:'false',show_teaser:'false'});
  panel.append(frame);
  load.textContent=fr?'Fermer le lecteur':'Close player';
 };
 visit.onclick=()=>{stop();quiet()};
 return {stop,card};
}
