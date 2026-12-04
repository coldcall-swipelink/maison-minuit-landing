/* =====================================================================
   MA PETITE GOURMANDISE — CONTENU MODIFIABLE
   Modifiez ce fichier, enregistrez, rechargez la page.
   ===================================================================== */

window.MPG = {

  /* --- Adresse de la borne ---------------------------------------------
     Renseignez le numéro et la rue : la carte et le bouton « Itinéraire »
     se mettent à jour seuls.                                            */
  adresse: {
    rue: "",                          // ex. "12 rue de Silly"
    ville: "92100 Boulogne-Billancourt",
    precision: "",                    // ex. "Devant la boulangerie, à côté de la pharmacie"
  },

  /* --- Coordonnées (laisser "" pour masquer) -------------------------- */
  telephone: "",                      // ex. "+33 6 12 34 56 78"
  whatsapp: "",                       // format international sans + ni espaces, ex. "33612345678"
  email: "",                          // ex. "contact@lapetitegourmandise.fr"
  instagram: "",                      // identifiant sans @, ex. "mapetitegourmandise"
  snapchat: "",
  tiktok: "",

  /* --- Ouverture -------------------------------------------------------
     Un créneau par jour (0 = dimanche, 1 = lundi … 6 = samedi).
     "00:00"–"24:00" = ouvert toute la journée. Laisser [] un jour fermé.
     Le badge « Ouvert maintenant / Fermé » se calcule tout seul.        */
  horaires: {
    1: [["00:00", "24:00"]],
    2: [["00:00", "24:00"]],
    3: [["00:00", "24:00"]],
    4: [["00:00", "24:00"]],
    5: [["00:00", "24:00"]],
    6: [["00:00", "24:00"]],
    0: [["00:00", "24:00"]],
  },
  // Phrase courte sur le réassort, affichée sous les horaires ("" pour masquer)
  reassort: "Vitrines garnies régulièrement avec des préparations du jour.",

  /* --- La carte ---------------------------------------------------------
     categorie : "sucre", "sale" ou "boisson"
     icone     : tiramisu, cookie, cheesecake, sushi, trompe, bagel-saumon,
                 bagel-poulet, salade, boisson
     image     : chemin d'une vraie photo (remplace l'illustration), ex.
                 "assets/img/tiramisu.webp" — format 4:3 conseillé (800 × 600).
                 Photos actuelles : banque d'images libre Pexels (licence
                 gratuite, usage commercial autorisé). À remplacer par vos
                 propres photos dès que possible.
     credit    : lien de la photo d'origine (affiché dans les mentions légales)
     prix      : ex. "4,50 €" (laisser "" pour masquer)
     badge     : petite étiquette, ex. "Best-seller" ("" pour masquer)   */
  produits: [
    { nom: "Tiramisu", categorie: "sucre", icone: "tiramisu",
      image: "assets/img/p-tiramisu.webp", credit: "https://www.pexels.com/photo/a-piece-of-tiramisu-on-a-plate-27305272/",
      prix: "", badge: "Signature",
      texte: "Mascarpone onctueux, biscuits imbibés de café et voile de cacao, en verrine." },
    { nom: "Cheesecake", categorie: "sucre", icone: "cheesecake",
      image: "assets/img/p-cheesecake.webp", credit: "https://www.pexels.com/photo/delicious-cherry-cheesecake-slice-on-plate-38495630/",
      prix: "", badge: "",
      texte: "Base biscuitée croustillante, crème fondante et touche fruitée." },
    { nom: "Sushi cheese", categorie: "sucre", icone: "sushi", prix: "", badge: "Coup de cœur",
      texte: "Le cheesecake roulé façon sushi : à picorer, à partager… ou pas." },
    { nom: "Trompe-l’œil", categorie: "sucre", icone: "trompe",
      image: "assets/img/p-trompe-loeil.webp", credit: "https://www.pexels.com/photo/assorted-artistic-pastries-on-display-34222008/",
      prix: "", badge: "",
      texte: "Il a l’air d’un fruit, c’est une pâtisserie. Surprise garantie à la première bouchée." },
    { nom: "Cookie", categorie: "sucre", icone: "cookie",
      image: "assets/img/p-cookie.webp", credit: "https://www.pexels.com/photo/close-up-of-chocolate-chip-cookies-on-a-tray-20558713/",
      prix: "", badge: "",
      texte: "Doré sur les bords, moelleux à cœur, généreux en pépites de chocolat." },
    { nom: "Bagel saumon", categorie: "sale", icone: "bagel-saumon",
      image: "assets/img/p-bagel-saumon.webp", credit: "https://www.pexels.com/photo/delicious-smoked-salmon-bagel-with-fresh-garnishes-35926363/",
      prix: "", badge: "",
      texte: "Saumon, cream cheese et fraîcheur d’herbes, dans un bagel moelleux." },
    { nom: "Bagel poulet", categorie: "sale", icone: "bagel-poulet",
      image: "assets/img/p-bagel-poulet.webp", credit: "https://www.pexels.com/photo/delicious-gourmet-chicken-bagel-sandwich-with-vegetables-30270632/",
      prix: "", badge: "",
      texte: "Poulet, crudités croquantes et sauce maison, pour un vrai repas sur le pouce." },
    { nom: "Salade de pâtes", categorie: "sale", icone: "salade",
      image: "assets/img/p-salade-pates.webp", credit: "https://www.pexels.com/photo/pasta-dish-on-white-ceramic-bowl-9399946/",
      prix: "", badge: "",
      texte: "Pâtes, légumes frais et assaisonnement maison. Fraîche et prête à emporter." },
    { nom: "Boissons", categorie: "boisson", icone: "boisson",
      image: "assets/img/p-boisson.webp", credit: "https://www.pexels.com/photo/refreshing-pink-drink-with-ice-cubes-in-hand-31540149/",
      prix: "", badge: "",
      texte: "Boissons fraîches pour accompagner votre douceur ou votre bagel." },
  ],

  /* --- Bandeau défilant ------------------------------------------------ */
  bandeau: ["Tiramisu", "Cheesecake", "Sushi cheese", "Trompe-l’œil", "Cookie", "Bagels", "Salade de pâtes", "Fait maison", "Boulogne-Billancourt"],

  /* --- Paiement (affiché dans « Comment ça marche ») ------------------- */
  paiement: "Carte bancaire et sans contact",

  /* --- Mentions légales (page mentions-legales.html) ------------------- */
  legal: {
    raisonSociale: "",                // ex. "Ma petite Gourmandise"
    forme: "",                        // ex. "Micro-entreprise"
    siret: "",
    directeur: "",                    // directeur de la publication
    hebergeur: "Netlify, Inc. — 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis",
  },
};
