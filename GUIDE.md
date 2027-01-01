# Mettre le site en ligne, gratuitement

Trois comptes gratuits suffisent, sans carte bancaire :

| Service | À quoi il sert | Limites du plan gratuit |
| --- | --- | --- |
| **Supabase** | Base de données, connexion de l'admin, photos | 500 Mo de données, 1 Go de photos, 5 Go de trafic par mois |
| **GitHub** | Garder le code et son historique | Dépôt privé gratuit |
| **Cloudflare Pages** | Héberger le site | 500 mises en ligne par mois |

Ne partagez jamais vos mots de passe ni la clé « secret » de Supabase, même avec une IA.

## Étape 0 · Voir le site sur votre ordinateur

Dans un terminal ouvert dans ce dossier :

```powershell
npm install
```

```powershell
npm run dev
```

Ouvrez ensuite <http://localhost:4321>. Sans base de données, le site est en **mode démonstration** : les contenus d'exemple s'affichent, et l'admin (<http://localhost:4321/admin/>) enregistre uniquement dans votre navigateur.

## Étape 1 · Créer la base de données (Supabase)

1. Créez un compte sur <https://supabase.com>, puis **New project**. Choisissez un mot de passe de base de données et gardez-le précieusement. Région conseillée : Europe (Frankfurt).
2. Menu **SQL Editor** › nouvelle requête : collez tout le contenu de `supabase/schema.sql`, puis **Run**.
3. Nouvelle requête : collez tout le contenu de `supabase/seed.sql`, puis **Run**. Les contenus de départ sont en place.

## Étape 2 · Créer votre compte administrateur

1. **Authentication › Users › Add user › Create new user** : votre e-mail, un mot de passe long et unique, et cochez **Auto Confirm User**.
2. Dans **SQL Editor**, lancez cette requête avec votre e-mail :

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'votre-adresse@exemple.com';
   ```

   Le résultat doit indiquer une ligne ajoutée. Sinon, l'adresse ne correspond pas à celle du compte.
3. **Authentication › Sign In / Providers** : désactivez **Allow new users to sign up**. Même sans cela, un compte inconnu ne pourrait rien modifier : seuls les comptes de la table `admins` ont ce droit.

Pour ajouter une personne, refaites les points 1 et 2. Pour lui retirer l'accès, supprimez son compte dans **Users**. Mot de passe oublié : supprimez le compte, puis recréez-le de la même façon.

## Étape 3 · Relier le site à la base

1. Dans Supabase, bouton **Connect** en haut du projet : copiez l'**URL du projet** (`https://….supabase.co`) et la **publishable key** (`sb_publishable_…`). On les retrouve aussi dans **Settings › API Keys**.
2. Copiez le fichier `.env.example`, nommez la copie `.env` et collez les deux valeurs :

   ```
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_KEY=sb_publishable_xxxx
   ```

   La clé *publishable* est faite pour être visible dans un site. La clé **secret** (`sb_secret_…`), elle, ne doit jamais y figurer.
3. Relancez `npm run dev`, ouvrez `/admin/`, connectez-vous et modifiez un texte pour vérifier.

## Étape 4 · Envoyer le code sur GitHub

1. Créez un compte sur <https://github.com>, puis un dépôt **privé** et **vide** nommé `site-lycee-bonaparte`.
2. Dans le terminal, une commande après l'autre (remplacez `VOTRE-COMPTE`) :

   ```powershell
   git init -b main
   ```

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "Première version du site"
   ```

   ```powershell
   git remote add origin https://github.com/VOTRE-COMPTE/site-lycee-bonaparte.git
   ```

   ```powershell
   git push -u origin main
   ```

   Si Git demande qui vous êtes au moment du `commit`, suivez les deux commandes qu'il affiche, puis recommencez. Le fichier `.env` et la maquette `.zip` ne sont pas envoyés.

## Étape 5 · Mettre en ligne (Cloudflare Pages)

1. Créez un compte sur <https://dash.cloudflare.com>.
2. **Workers & Pages › Create › onglet Pages › connecter un dépôt Git**, puis choisissez votre dépôt.
3. Réglages :
   - Framework preset : **Astro**
   - Build command : `npm run build`
   - Build output directory : `dist`
   - Environment variables : `PUBLIC_SUPABASE_URL` et `PUBLIC_SUPABASE_KEY`, avec les mêmes valeurs que dans `.env`
4. **Save and Deploy**. Le site est en ligne à une adresse en `.pages.dev`.
5. Si cette adresse n'est pas `https://lycee-bonaparte.pages.dev`, corrigez la ligne `site:` de `astro.config.mjs`.

Ensuite :

- **un contenu modifié dans l'admin** apparaît aussitôt sur le site ;
- **un changement dans le code** part en ligne après `git add .`, `git commit -m "…"` puis `git push`.

## Étape 6 · Avant l'ouverture officielle

- [ ] Obtenir l'accord écrit du lycée : nom, logos (lycée et AEFE), textes.
- [ ] Vérifier les droits à l'image : élèves mineurs, photos et noms du personnel.
- [ ] Remplacer les contenus d'exemple, notamment les trois offres d'emploi et les actualités.
- [ ] Ajouter une page de mentions légales et de confidentialité : les formulaires recueillent des noms et des adresses e-mail.
- [ ] Remettre les vrais liens à la place des trois boutons simulés (cherchez `data-simulation` dans `src/pages/`) :
  - Eduka, pages Inscriptions et Académie : <https://lyceebonaparte.eduka.school/>
  - Sélection Élite, page Académie : <https://framaforms.org/selections-pour-integrer-les-clubs-elite-de-lacademie-bonaparte-annee-2026-2027-1752480143>
- [ ] Passer `officiel: true` dans `src/config/site.js`. Cela retire « Maquette conceptuelle » du pied de page et autorise Google à référencer le site.

## À savoir sur le plan gratuit

- **Pause.** Supabase met un projet gratuit en pause après une semaine sans activité. Les visites comptent comme activité ; pendant les vacances, ouvrez le site de temps en temps. En cas de pause, relancez le projet depuis le tableau de bord Supabase.
- **Sauvegardes.** Le plan gratuit n'en fait pas. Une fois par mois, exportez les tables en CSV depuis **Table Editor**.
- **Messages.** Le formulaire de contact n'envoie pas d'e-mail : les messages arrivent dans l'onglet **Messages** de l'admin, à consulter régulièrement.
- **Lettre d'information.** Le site recueille les adresses ; l'envoi se fait depuis votre messagerie, en copie cachée (Cci), ou avec un service spécialisé.
- **Nom de domaine.** Une adresse comme `lycee-bonaparte.fr` est payante, ou appartient déjà au lycée. Elle se relie dans Cloudflare Pages › **Custom domains**.
