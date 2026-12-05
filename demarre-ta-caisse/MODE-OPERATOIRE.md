# Démarre Ta Caisse — un article de blog publié automatiquement chaque jour

Mise en place : environ 30 minutes, **une seule fois**. Ensuite, il n'y a plus rien à faire.

Chaque jour, à l'heure choisie, Claude écrit un article, l'ajoute au site et l'envoie sur GitHub.
Netlify voit le changement et met le site en ligne tout seul quelques minutes plus tard.

---

## Étape 1 — Les 3 comptes

| Compte | Où | Prix |
| --- | --- | --- |
| Claude Pro | https://claude.ai → « Passer à Pro » | environ 20 € / mois |
| GitHub | https://github.com/signup | gratuit |
| Netlify | https://app.netlify.com/signup → « Sign up with GitHub » | gratuit |

Pour Netlify, choisir **« Sign up with GitHub »** : les deux comptes sont reliés d'office.

## Étape 2 — Mettre le site sur GitHub

1. Dézipper `demarre-ta-caisse.zip` sur l'ordinateur.
2. Sur GitHub, en haut à droite : **+** → **New repository**.
   - Repository name : `demarre-ta-caisse`
   - **Private**
   - Cocher **Add a README file**
   - **Create repository**
3. Dans le dépôt : **Add file** → **Upload files**.
4. Ouvrir le dossier dézippé, **sélectionner tout son contenu** (pas le dossier lui-même) et le glisser dans la page.
   On doit voir arriver `index.html`, `CLAUDE.md`, `assets`, `blog`, `scripts`…
5. En bas : **Commit changes**.

## Étape 3 — Brancher Netlify sur GitHub

1. https://app.netlify.com → **Add new site** → **Import an existing project** → **GitHub**.
2. Autoriser Netlify, choisir le dépôt `demarre-ta-caisse`.
3. Réglages :
   - Branch to deploy : `main`
   - Build command : **laisser vide**
   - Publish directory : `.` (un point)
4. **Deploy**. Le site est en ligne en une minute.
5. Pour choisir l'adresse : **Site configuration** → **Change site name**.

> Si le site est déjà en ligne sur un compte Netlify (adresse actuelle : demarre-ta-caisse.netlify.app),
> on peut garder cette adresse : dans ce site, **Site configuration** → **Build & deploy** →
> **Link repository**, et choisir le dépôt GitHub.

## Étape 4 — Relier Claude à GitHub

1. Ouvrir https://claude.ai/code, connecté au compte Claude Pro.
2. Se connecter avec GitHub quand c'est demandé.
3. Installer l'application **Claude** sur le dépôt `demarre-ta-caisse`
   (**Only select repositories** → `demarre-ta-caisse` → **Install**).

## Étape 5 — Créer la tâche quotidienne

1. Ouvrir https://claude.ai/code/routines → **Nouvelle tâche** (« New »).
2. Dépôt : `demarre-ta-caisse`.
3. Fréquence : **Tous les jours** (« Daily »), par exemple à 7 h.
4. Consigne : copier-coller exactement ce texte :

   ```
   Publie l'article de blog du jour en suivant exactement les consignes du fichier CLAUDE.md
   à la racine du dépôt : choisis un sujet jamais traité, écris le fichier dans blog/articles/,
   lance python3 scripts/build_blog.py, puis envoie le tout directement sur la branche main
   avec git push origin HEAD:main. Ne demande aucune confirmation, fais tout en une fois.
   ```

5. Enregistrer.

## Étape 6 — Tester une fois

1. Sur la tâche : **Exécuter maintenant** (« Run now »).
2. Attendre quelques minutes, puis ouvrir `https://<adresse-du-site>/blog/` : le nouvel article doit apparaître.
3. Sur GitHub, dans le dépôt, on voit un nouvel envoi « Article du jour : … ».

**Si l'article n'apparaît pas** :
- sur GitHub, regarder s'il est arrivé sur une branche `claude/…` au lieu de `main` :
  Claude n'a pas eu le droit d'envoyer sur `main`. Vérifier qu'aucune règle de protection
  de branche ne bloque `main` (**Settings** → **Branches** / **Rules**) et relancer ;
- ouvrir la tâche sur claude.ai/code pour lire ce que Claude a fait et l'erreur éventuelle.

## Ensuite

Rien à faire au quotidien. Conseils :
- jeter un œil une fois par semaine à https://<adresse-du-site>/blog/ ;
- un article de mauvaise qualité ? Le supprimer de `blog/articles/` sur GitHub (icône poubelle).
  Il disparaîtra du site au prochain article ;
- changer les règles (ton, sujets, longueur, prix) : modifier `CLAUDE.md` sur GitHub (icône crayon) ;
- le jour où un nom de domaine est acheté : modifier `SITE_URL` en haut de `scripts/build_blog.py`.

## Bon à savoir

- Les articles consomment le quota de l'abonnement Claude Pro, comme une conversation. Si le quota
  est épuisé un jour, l'article de ce jour-là n'est pas écrit ; tout reprend le lendemain.
- Un article par jour, c'est beaucoup pour Google : la qualité compte plus que la quantité.
  Passer à 3 fois par semaine se fait dans la tâche (fréquence personnalisée).
