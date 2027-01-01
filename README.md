# Big Deal Gym, les machines

App web installable : on scanne le QR code d'une machine et la fiche de l'exercice s'ouvre (démonstration, muscles travaillés, consignes).

Aucun serveur, aucun compte. Les favoris restent sur le téléphone et les images de la caméra ne sont jamais envoyées.

## Modifier le contenu

- **Exercices, textes, vidéos** : `exercices.js`. Pour une vidéo, ajouter `video:'videos/dips.mp4'` ou `yt:'identifiant YouTube'` à l'exercice.
- **Photos des machines** : `images/machines/<id>.webp` et `<id>-p.webp`, avec `photo:1` dans `exercices.js`. Une vidéo ajoutée plus tard prend la place de la photo.
- **Galerie** : `galerie.js`, une ligne par photo. Les listes « Événement » et « Période » se créent toutes seules. Les photos vont dans `images/galerie/`. Un point rouge s’affiche sur l’onglet tant que les nouvelles photos n’ont pas été vues.
- **Actualités et jours de fermeture** : `actus.js`, avec le modèle à copier en haut du fichier. Les photos vont dans `images/actus/`.
- **Événements à venir** : `EVENEMENTS` dans `actus.js`, puis `node agenda/creer.js` pour créer les fichiers du calendrier.
- **Favoris et notes** : gardés sur le téléphone du client (`localStorage`), jamais envoyés.
- **Horaires** : `OUVRE` et `FERME` à la fin de `app.js`, et le texte de l'onglet Contact dans `index.html`.
- **Stickers de l'onglet Story** : `story.js`. Les images sont créées sur le téléphone, rien n'est envoyé. Les vignettes toutes faites sont dans `images/story/` : à refaire si un visuel change.
- **Coordonnées** : l'onglet Contact, dans `index.html`.
- **Ne jamais changer l'`id`** d'un exercice dont le QR code est déjà collé.

Tout changement sur `main` est mis en ligne automatiquement, une fois GitHub Pages activé.

## Mise en ligne

1. Settings > General > Danger Zone : rendre le dépôt public (GitHub Pages gratuit l'exige).
2. Settings > Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. L'app est sur https://loicbron1998.github.io/big-deal-machines/

## Adresse app.bigdealgym.ch

1. Chez Infomaniak, ajouter un enregistrement `CNAME` : `app` vers `loicbron1998.github.io`.
2. Dans Settings > Pages > Custom domain, saisir `app.bigdealgym.ch`, puis cocher « Enforce HTTPS ».
3. Vérifier l'adresse avec un vrai QR code, et seulement ensuite imprimer les autocollants (`https://app.bigdealgym.ch/#dips`).

## Avant l'ouverture aux clients

- Faire valider les textes et les muscles par un coach de la salle.
- Remplacer les animations par les vidéos.
- Enlever « Version d'essai » et la ligne `noindex` dans `index.html`.

Bibliothèques incluses : jsQR (Apache 2.0), qrcode-generator (MIT). Polices : Anton, Barlow Condensed, Inter (SIL OFL).

## Page de présentation

`decouvrir/` : la page qui présente l'app, à lier depuis le site de la salle. Quand l'adresse change : refaire `qr.svg`, changer le lien et `og:image`, et enlever la ligne `noindex`. Puis `python3 decouvrir/un-fichier.py` : recrée `application.html`, la même page en un seul fichier, à déposer sur bigdealgym.ch.
