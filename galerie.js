// Les photos de la galerie. Une ligne par photo, dans l'ordre que tu veux : l'app les trie par date.
//   src     la photo, en général dans images/galerie/
//   mini    facultatif : une version plus légère pour la grille
//   date    AAAA-MM-JJ : crée toute seule la période « décembre 2026 »
//   album   l'événement ou le thème : crée tout seul le choix dans la liste
//   titre   facultatif : la légende
// Exemple :
//   {src:'images/galerie/soiree-1.webp', date:'2027-02-14', album:'Soirée d’ouverture', titre:'L’équipe'},
const GALERIE=[
...[['hip-thrust-guide','Hip thrust guidé'],['hip-extension','Hip extension'],['hip-thrust-debout','Hip thrust debout'],['kickback-pendulum','Kickback pendulum'],['rdl-fentes-bulgares','RDL et fentes bulgares']]
  .map(([id,titre])=>({src:`images/machines/${id}.webp`,mini:`images/machines/${id}-p.webp`,date:'2026-12-27',album:'Nouvelles machines',titre})),
];
