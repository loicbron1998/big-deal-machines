// Les photos de la galerie. Une ligne par photo, dans l'ordre que tu veux : l'app les trie par date.
//   src     la photo, en général dans images/galerie/
//   mini    facultatif : une version plus légère pour la grille
//   date    AAAA-MM-JJ : crée toute seule la période « décembre 2026 »
//   album   l'événement ou le thème : crée tout seul le choix dans la liste
//   titre   facultatif : la légende
//   haut    facultatif : la partie à garder dans la grille, de 0 (haut) à 100 (bas)
// Exemple :
//   {src:'images/galerie/soiree-1.webp', date:'2027-02-14', album:'Soirée d’ouverture', titre:'L’équipe'},
const GALERIE=[
...[[52,'Le gâteau de l’ouverture'],[62,'Devant le mur de la salle'],[52,'Proud member of Big Deal Gym'],[36],[68,'Les cupcakes Big Deal'],[48],[42,'Le t-shirt des premiers soutiens'],[72],[64,'On coupe le gâteau'],[38],[38],[32],[40],[48],[52,'Le néon'],[45,'Le gâteau de près']]
  .map(([haut,titre],i)=>{const n='images/galerie/ouverture-'+String(i+1).padStart(2,'0');return{src:n+'.webp',mini:n+'-p.webp',date:'2026-11-28',album:'Ouverture BDG',haut,titre}}),
...[['hip-thrust-guide','Hip thrust guidé'],['hip-extension','Hip extension'],['hip-thrust-debout','Hip thrust debout'],['kickback-pendulum','Kickback pendulum'],['rdl-fentes-bulgares','RDL et fentes bulgares']]
  .map(([id,titre])=>({src:`images/machines/${id}.webp`,mini:`images/machines/${id}-p.webp`,date:'2026-12-27',album:'Nouvelles machines',titre})),
];
// Facultatif : quelques mots sous le nom d'un événement
const ALBUMS={
'Ouverture BDG':'La salle a fêté son ouverture avec celles et ceux qui l’ont soutenue en achetant un t-shirt. Merci à vous !',
};
