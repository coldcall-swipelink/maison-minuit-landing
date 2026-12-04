/* =====================================================================
   DÉMARRE TA CAISSE — CONTENU MODIFIABLE
   Modifiez ce fichier, enregistrez, rechargez la page.
   ===================================================================== */

window.DTC = {

  /* --- Coordonnées -----------------------------------------------------
     Tant que le téléphone est vide, les boutons « Appeler » mènent à la
     section Contact.                                                    */
  telephone: "+33 6 95 49 67 55",
  whatsapp: "",             // numéro au format international sans + ni espaces, ex. "33612345678"
  email: "",                // ex. "contact@demarretacaisse.fr"
  horaires: "",             // ex. "7j/7 · 24h/24" (laisser vide pour masquer)

  /* --- Services -------------------------------------------------------
     prix : affiché en étiquette sur la carte (laisser "" pour masquer).  */
  services: [
    { icone: "eclair",   titre: "Redémarrage au booster", prix: "29,99 €",
      texte: "Batterie à plat ? On redémarre votre véhicule avec un booster professionnel, là où il est garé." },
    { icone: "batterie", titre: "Changement de batterie", prix: "Sur devis",
      texte: "Batterie en fin de vie : on la remplace sur place par une batterie neuve adaptée à votre véhicule." },
    { icone: "moteur",   titre: "Diagnostic auto", prix: "29,99 €",
      texte: "Voyant moteur allumé ? On branche la valise sur la prise OBD, on lit les codes défaut et on teste batterie, démarreur et alternateur." },
    { icone: "lieu",     titre: "Partout où vous êtes",
      texte: "Domicile, parking, bureau, parking souterrain : on intervient directement sur place." },
  ],

  /* --- Ouverture -------------------------------------------------------
     Film d'ouverture (paysage pour ordinateur, vertical pour mobile).
     Mettre introVideo: "" pour revenir à l'autoroute dessinée en direct. */
  introVideo: {
    paysage: "assets/video/intro-paysage.mp4",
    portrait: "assets/video/intro-portrait.mp4",
    posterPaysage: "assets/video/intro-paysage.jpg",
    posterPortrait: "assets/video/intro-portrait.jpg",
    stillPaysage: "assets/video/intro-paysage-still.jpg",
    stillPortrait: "assets/video/intro-portrait-still.jpg",
  },

  /* --- Phrases des bandes de chantier défilantes ---------------------- */
  bande: ["Dépannage batterie", "Redémarrage au booster 29,99 €", "Diagnostic auto 29,99 €", "Changement de batterie sur devis", "Région parisienne", "On vient à vous"],

  /* --- Tarif mis en avant dans l'accueil ----------------------------- */
  tarifPhare: { prix: "29,99 €", libelle: "le redémarrage au booster" },

  /* --- Zone d'intervention -------------------------------------------- */
  zones: [
    { code: "75", nom: "Paris" },
    { code: "92", nom: "Hauts-de-Seine" },
    { code: "93", nom: "Seine-Saint-Denis" },
    { code: "94", nom: "Val-de-Marne" },
    { code: "77", nom: "Seine-et-Marne" },
    { code: "78", nom: "Yvelines" },
    { code: "91", nom: "Essonne" },
    { code: "95", nom: "Val-d’Oise" },
  ],
};
