// Les actualités de la salle, dans l'ordre que tu veux : l'app les trie, la plus récente en haut.
// Pour en ajouter une, copie le modèle entre les crochets et change les textes :
//
//   {date:'2027-01-15', titre:'Nouvelle machine', texte:'Le hack squat est arrivé au fond de la salle.'},
//
// Facultatif :
//   fin:'2027-01-31'                  l'actualité disparaît après ce jour
//   photo:'images/actus/hack.webp'    une photo au-dessus du titre
//   lien:'https://…', bouton:'S’inscrire'
//   machines:['hip-extension', …]     les photos des machines, qui ouvrent leur fiche
// Une date future reste cachée jusqu'au jour dit.
const ACTUS=[
{date:'2026-12-27', titre:'Les nouvelles machines sont arrivées',
 texte:'Cinq nouvelles machines pour les fessiers et les ischios t’attendent à la salle. Touche une photo pour ouvrir sa fiche.\nDes vidéos explicatives pour chaque machine arriveront dans les prochaines semaines.',
 machines:['hip-thrust-guide','hip-extension','hip-thrust-debout','kickback-pendulum','rdl-fentes-bulgares']},
];
// Les événements à venir, en haut de la rubrique. Chacun disparaît tout seul le lendemain.
//   {id:'soiree-membres', date:'2027-02-14', debut:'18:30', fin:'21:00', titre:'Soirée des membres', texte:'Grillades et musique.'},
// id : sans espace ni accent, unique. Facultatif : debut, fin, lieu, photo, lien + bouton, viens:false pour enlever « Je viens »
// Après un ajout ou un changement : node agenda/creer.js (prépare le fichier « Ajouter au calendrier »)
const EVENEMENTS=[
];
// Jours de fermeture : l'app affiche alors « Fermé aujourd'hui ». Exemple : ['2027-01-01','2027-04-04']
const FERMETURES=[
];
