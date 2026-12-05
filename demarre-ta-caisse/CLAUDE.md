# Démarre Ta Caisse — consignes pour Claude

Site vitrine statique d'un service de **dépannage batterie et diagnostic auto sur place, en région parisienne**.
Hébergé sur Netlify : chaque envoi (push) sur la branche principale met le site en ligne automatiquement.

## Tâche : publier l'article de blog du jour

Quand on te demande de publier l'article du jour, fais exactement ceci, dans l'ordre.

1. **Regarde ce qui existe déjà** : liste `blog/articles/`. Lis les titres. Ne refais jamais un sujet déjà traité (même reformulé).
2. **Choisis un sujet nouveau** dans les thèmes ci-dessous, en variant d'un jour à l'autre.
3. **Écris l'article** dans un nouveau fichier `blog/articles/AAAA-MM-JJ-sujet-en-minuscules.md`
   (date du jour, nom en minuscules, sans accents, mots séparés par des tirets), avec cet en-tête :

   ```
   ---
   titre: Le titre de l'article
   description: Résumé de 140 à 160 caractères, donne envie de cliquer.
   date: AAAA-MM-JJ
   ---
   ```

   Puis le texte : paragraphes séparés par une ligne vide, intertitres avec `## `, listes avec `- `, gras avec `**…**`.
4. **Fabrique le blog** : `python3 scripts/build_blog.py`. Il doit afficher « Blog fabriqué ». S'il affiche une erreur, corrige le fichier de l'article et relance.
5. **Publie** : `git add -A && git commit -m "Article du jour : <titre>" && git push origin HEAD:main`
   (remplace `main` par le nom de la branche principale du dépôt si elle s'appelle autrement).

Ne modifie **aucun autre fichier** que le nouvel article et les fichiers produits par le script (`blog/`, `sitemap.xml`).

## Règles de rédaction

- Français, ton simple, direct et rassurant, comme un dépanneur qui explique à un client. Vouvoiement.
- 600 à 1000 mots. Un intertitre `##` toutes les 150 à 250 mots.
- Utile et concret : le lecteur doit apprendre quelque chose ou savoir quoi faire.
- Termine par une courte section « En résumé ».
- Tu peux mentionner, une fois et sans insister, que Démarre Ta Caisse intervient sur place.
- Pas d'emojis, pas de listes interminables, pas de remplissage.

## Ce qu'il est interdit d'inventer

- **Prix** : uniquement ceux-ci — redémarrage au booster 29,99 €, diagnostic auto 29,99 €, changement de batterie sur devis. Aucun autre prix, aucune promotion.
- **Délais, garanties, horaires, chiffres, statistiques, études, marques, témoignages clients** : n'en invente aucun. Reste sur des conseils généraux et vrais.
- **Zone** : région parisienne / Île-de-France uniquement.
- En cas de doute sur un fait technique, reste prudent (« en général », « le plus souvent ») ou n'en parle pas.

## Thèmes possibles

Batterie (signes d'usure, froid, chaleur, voiture qui reste immobile, petits trajets, entretien, recharge, remplacement),
démarrage (voiture qui ne démarre pas, démarreur, alternateur, booster, câbles),
voyants du tableau de bord (moteur, batterie, huile, température, ABS, freins, ce que veut dire chaque couleur),
diagnostic (prise OBD, codes défaut, quand faire un diagnostic),
conseils pratiques (panne au parking souterrain, avant un long trajet, véhicules hybrides et batterie 12 V, voiture de location, hiver en Île-de-France).
