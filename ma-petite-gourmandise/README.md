# Ma petite Gourmandise — By Y.A

Site vitrine statique (HTML / CSS / JS, sans build) de la borne de pâtisseries maison à Boulogne-Billancourt.

**Mise en ligne** : glisser-déposer ce dossier sur https://app.netlify.com/drop (sans `README.md`).

**Tout le contenu se modifie dans [`assets/js/config.js`](assets/js/config.js)** :
adresse de la borne, téléphone / Instagram / WhatsApp / e-mail, horaires (le badge « Ouvert / Fermé » se calcule seul, heure de Paris),
produits (nom, texte, prix, badge, photo), bandeau défilant, mentions légales.

- Ouverture animée (le paquet-cadeau se dénoue) : une fois par visite, désactivée si « réduire les animations » est activé.
- Illustrations des produits dessinées en SVG (`assets/js/icons.js`) : une vraie photo dans `image` les remplace.
- Aucun cookie : polices hébergées sur le site, Google Maps chargé seulement après un clic.
