// Each beat links a physical clue to a character's intention.
// Speaker 0 records sound, speaker 1 frames the shot. City differences stay explicit.
const beats=[
 [0,'Dans le reflet, il reste une deuxième chaise. Ne bouge pas. Je voudrais garder le son de la pièce.','There’s a second chair in the reflection. Hold still. I want to keep the sound of this room.'],
 [1,'Le reçu est en double. J’ai gardé le tien pour écrire un truc au dos. Je n’ai jamais trouvé les mots.','Two receipts. I kept yours to write something on the back. I never found the words.'],
 [0,'Les trous dans le papier dessinent trois niveaux. Baisse le son du club. Il y a une voix dessous.','The holes in the paper mark three levels. Bring the club down. There’s a voice underneath.'],
 [1,'Trois trouées dans le béton. Je cours après la lumière. De loin, on dirait que je te fuis.','Three gaps in the concrete. I’m chasing the light. From a distance it looks like I’m running from you.'],
 [0,'La clé ouvre le passage. Tu vois le reflet tout au fond ? Je reconnaîtrais ce bruit de monnaie partout.','The key fits the passage. See that glint at the far end? I’d know that coin sound anywhere.'],
 [1,'J’ai coupé la photo en cinq. En remontant les marches, regarde ce que j’ai laissé hors champ.','I cut the photo into five. As you climb, look at what I left outside the frame.'],
 [0,'Six clics de roue sur la bande. J’ai cru que tu rentrais. C’était un vélo dans la rue.','Six clicks on the tape. I thought you were coming home. It was a bicycle outside.'],
 [1,'Le rythme des assiettes… On entend nos matins avant même de voir la cuisine. Retourne la dernière.','The rhythm of plates… You can hear our mornings before you see the kitchen. Turn the last one over.'],
 [1,'Une répétition de cascade, deux câbles à synchroniser. Mon ombre annonce chaque coup. Attends son geste.','A stunt rehearsal. Two cables to sync. My shadow gives every hit away. Wait for its move.'],
 [0,'L’image est arrivée avant le son. Reprends les quatre frappes. On saura quelle prise garder.','Picture arrived before sound. Play the four hits back. We’ll know which take to keep.'],
 [1,'Quand je me tais, parfois je cherche juste un endroit calme. La deuxième prise tourne encore. Tu laisses quoi ici ?','Sometimes when I go quiet I’m looking for a quiet place. Take two is still rolling. What will you leave here?'],
 [0,'Le papier garde la forme de ton geste. Plie-le sur la ligne. On verra où était la table.','The paper remembers your gesture. Fold it along the line. We’ll see where the table stood.'],
 [0,'Deux verres à porter. Un soir, j’ai arrêté de surveiller la porte. C’est là que j’ai remarqué la signature.','Two glasses to carry. One night I stopped watching the door. That’s when I noticed the signature.'],
 [1,'Trois sons, puis un espace. Je pensais que le silence te reposait aussi. Je ne te l’ai jamais demandé.','Three sounds, then a space. I thought silence gave you a rest too. I never asked.'],
 [0,'La porte, la branche, le cœur. On a cadré les mêmes choses à des heures différentes. Retrouve les paires.','The door, the branch, the heart. We framed the same things at different hours. Find the pairs.'],
 [1,'Je reconnais cette pièce aux sillons du sol. Suis-les jusqu’à la porte. J’y ai laissé deux versions du film.','I know this room by the grooves in the floor. Follow them to the door. I left two cuts of the film there.'],
 [0,'Dans ce reflet, je suis restée. Aligne les horizons. Regarde où je pose le micro.','In this reflection I stayed. Line up the horizons. Look where I set the mic down.'],
 [1,'Sur cette route, tu es partie. Remonte vers le nord. Au dernier arrêt, les deux bobines portent le même mot.','On this road you left. Head north. At the last stop both reels carry the same word.'],
 [0,'Deux pistes. Deux villes. Place la coupe entre les deux bruits de chaise. Je veux entendre la pièce entière.','Two tracks. Two cities. Cut between the chair scrapes. I want to hear the whole room.'],
 [1,'Il reste une place à côté de moi. Tu peux poser la machine, si tu veux.','There’s a place beside me. You can put the machine down, if you like.']
];
export const words=(fr,en)=>document.documentElement.lang==='fr'?fr:en;
export function take(city,n,role,call,fr){
 const pick=(a,b)=>fr?a:b;
 const [who,f,e]=beats[n-1];
 let pre='';
 if(n===1)pre=city==='Tunis'?
  pick('De retour de Serbie avec son matériel de son, Zoufreya retrouve Zoufri, directeur de la photo à Tunis. Sur leur première bande, dix-sept secondes sans voix.','Back from Serbia with her sound kit, Zoufreya joins Zoufri, a cinematographer in Tunis. Their first tape holds seventeen seconds without a voice.'):
  pick('Plus tard, à Belgrade. Nika revient de Tunis pour refaire sa vie. Au studio, Vuk arrive de Tunis pour un tournage. Ils se rencontrent. Une chaise grince. Elle connaît déjà ce son.','Later, in Belgrade. Nika has returned from Tunis to start over. Vuk arrives from Tunis for a shoot. They meet in a studio. A chair scrapes. She already knows that sound.');
 if(n===12||n===20)pre=[
  pick('La prise intacte attend sur la table.','The untouched take waits on the table.'),
  pick('Un petit carré de papier. « Un café ? »','A little square of paper. “Coffee?”'),
  pick('La porte est restée entrouverte.','The door is still ajar.')
 ][call]||'';
 const thought=role===0?pick('Au casque','In headphones'):pick('Dans le viseur','Through the lens');
 return {pre,who,line:pick(f,e),thought};
}
