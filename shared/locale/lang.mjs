import copy from './fr.json?v=crate1' with {type:'json'};
const clean=s=>s.trim().replace(/\s+/g,' ');
export function translate(source,lang='fr'){
 if(lang!=='fr'||typeof source!=='string'||!source.trim())return source;
 const key=clean(source);
 const progress=key.match(/^(✓ |🔓 |🔒 )(.+)$/);
 if(progress)return source.replace(source.trim(),()=>progress[1]+translate(progress[2]));
 let result=Object.hasOwn(copy,key)?copy[key]:null;
 if(!result){
  const patterns=[
   [/^Return to chapter (\d+)$/,'Retour au chapitre $1'],[/^Echo (\d+)$/,'Écho $1'],
   [/^(.+) \/ (\d+) of 20$/,(_,act,n)=>translate(act)+' / '+n+' sur 20'],
   [/^Challenge hearts (.*)$/,'Cœurs $1'],[/^Bolts (.*)$/,'Boulons $1'],
   [/^TICKETS (\d+) BUMPS (.*)$/,'TICKETS $1  CHOCS $2'],
   [/^(.+) L(\d+) hearts (\d+)$/,(_,a,b,c)=>translate(a)+' N'+b+' cœurs '+c],
   [/^Welcome to (.+)\.$/,'Bienvenue à $1.'],[/^Start Love (.+) →$/,'Commencer Love $1 →'],
   [/^LOVE (.+) \/ Your character travels with you\.$/,'LOVE $1 / Ton personnage voyage avec toi.'],
   [/^Choose a slot for Love (.+) →$/,'Choisis une partie pour Love $1 →'],
   [/^Love (.+) selected\. Choose your slot, then press the green city button\.$/,'Love $1 · Choisis une partie puis le bouton vert.'],
   [/^Ready in (.+)s$/,'Prêt dans $1 s'],[/^(.+) · Inside$/,'$1 · Intérieur'],
   [/^(.+) STOPS$/,'$1 LIEUX'],[/^(.+) added\. Temporary collection\.$/,'$1 ajouté au casier temporaire.'],
   [/^(.+) added\. Open Music & Safe to inspect your locker\.$/,'$1 ajouté. Retrouve ton casier dans Musique et coffre.'],
   [/^✓ (.+) collected$/,'✓ $1 obtenu'],[/^Add (.+) to locker$/,'Ajouter $1 au casier'],
   [/^Resume (.+) slot (.+) with autosave\?$/,'Reprendre $1, partie $2, avec sauvegarde automatique ?'],
   [/^Recover (\d+) saves, (\d+) records and (\d+) locker items into this browser\? This stores local identity and progress\.$/,'Restaurer $1 sauvegardes, $2 disques et $3 objets dans ce navigateur ? Le profil et la progression seront enregistrés localement.'],
   [/^(.+) · (\d+) of 20$/,(_,act,n)=>translate(act)+' · '+n+' sur 20'],
   [/^(.+) is too long\.$/,'Champ trop long.'],[/^(.+) must be an HTTPS link\.$/,'Utilise un lien HTTPS.'],
   [/^(\d+) (dots|hearts|fragments)$/i,(_,n,k)=>n+' '+translate(k)],
   [/^(.+) · (easy|normal|hard) · (\d+\/\d+) dots$/,(_,s,l,n)=>translate(s)+' · '+translate(l)+' · '+n+' points']
  ];
  for(const [rx,value] of patterns)if(rx.test(key)){result=key.replace(rx,value);break}
  if(!result){
   const prefix=key.match(/^(From the previous chapter · |Echo · |In the build · |Next clue · |\+ |↳ |← |▶ |\d+ (?:\/ |· )|On the last page, in your own hand — )(.+)$/);
   if(prefix)result=(copy[prefix[1].trim()]||prefix[1].trim())+' '+(prefix[1].startsWith('On the last')?prefix[2]:translate(prefix[2]));
   else if(/ (↗|→)$/.test(key))result=translate(key.slice(0,-2))+key.slice(-2);
   else if(/[.!?] /.test(key))result=key.split(/(?<=[.!?]) /).map(s=>translate(s)).join(' ');
   else if(key.includes(' · ')||key.includes(' / '))result=key.split(/( · | \/ )/).map(s=>s===' · '||s===' / '?s:translate(s)).join('');
  }
 }
 return result&&result!==key?source.replace(source.trim(),()=>result):source;
}
export const tr=value=>translate(value,typeof document==='undefined'?'en':document.documentElement?.lang||'en');

// Canvas labels use the same catalogue as accessible HTML controls.
export function gfLabel(context,label,...args){
 context.fillText(tr(label),...args);
}
