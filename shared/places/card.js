import {describe} from './directory.js?v=crate1';

function element(tag,text){
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 return el;
}
export function placeCard(city,place,open=false){
 const info=describe(city,place);
 const card=element('details');card.className='place-card';card.open=open;
 card.append(element('summary',(info.pending?'Shop':info.fiction?'Story setting':'Visit in real life')+' · '+info.name));
 const body=element('div');
 body.append(element('strong',info.intro));
 if(!info.fiction)body.append(element('p',info.address||info.area));
 if(info.hours)body.append(element('p',info.hours+' · Check before visiting.'));
 const links=element('div');links.className='place-links';
 function link(text,url){
  if(!url||!/^https:\/\//.test(url))return;
  const a=element('a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';
  links.append(a);
 }
 if(info.phone){
  const a=element('a',(info.phoneLabel||'Call')+' · '+info.phone);
  a.href='tel:'+info.phone.replace(/ /g,'');links.append(a);
 }
 if(info.email){const a=element('a',info.email);a.href='mailto:'+info.email;links.append(a)}
 link(place.id==='eddisco'?'Discogs':'Official website',info.site);
 if(city==='tunis'&&place.id==='eddisco')link('Hamdi Ryder · SoundCloud','https://soundcloud.com/hamdiryder');
 if(info.instagram)link(info.listed&&!info.profileConfirmed?'Listed Instagram':'Instagram','https://www.instagram.com/'+info.instagram+'/');
 link(info.fiction?'Nearby area on Google Maps':info.site||info.placeId||info.phone?'Google Maps & reviews':'Find on Google Maps',info.maps);
 if(city==='tunis'&&place.id==='ekcci'){
  link('SpineCorteks · designer','https://spinecorteks.github.io/');
  link('Designer Instagram','https://www.instagram.com/spinecorteks/');
 }
 link('Visitor guide',info.guide);link('Bourgo Mall',info.host);
 link(info.listed?'Business listing':'Contact page',info.source);
 if(links.childElementCount)body.append(links);
 if(info.note)body.append(element('p',info.note));
 if(info.maps)body.append(element('small','For photos and current reviews, open the matching Google listing. Some areas have no review page.'));
 if(place.id!=='eddisco'&&(info.phone||info.site||info.source))body.append(element('small','Checked 12 Dec 2026 · Independent game reference.'));
 card.append(body);return card;
}
