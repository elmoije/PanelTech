# Guide de mise en ligne (100% navigateur, zéro console)

## Étape 1 : Créer la base de données sur Supabase
1. Va sur https://supabase.com et crée un projet gratuit.
2. Dans le menu à gauche, clique sur **SQL Editor** > **New Query**.
3. Ouvre le fichier `supabase_setup.sql` (inclus dans ce ZIP), copie tout son contenu, colle-le dans Supabase et clique sur **Run**.
4. Va dans **Project Settings** (icône engrenage en bas à gauche) > **API Keys** et note :
   - **Project URL**
   - **Publishable key** (ou `anon` key)

## Étape 2 : Mettre les fichiers sur GitHub (sans ligne de commande)
1. Va sur https://github.com et clique sur **+** > **New repository**.
2. Donne-lui un nom (ex: `mon-panel`), coche **Private** (Privé), puis clique sur **Create repository**.
3. Sur la page suivante, clique sur le lien bleu **"uploading an existing file"**.
4. Dézippe l'archive `mon-panel-vercel.zip` sur ton ordinateur, sélectionne **tous les fichiers et dossiers à l'intérieur** (app, lib, package.json, middleware.ts, etc.) et glisse-les dans la fenêtre GitHub.
5. Attends la fin du chargement et clique sur le bouton vert **Commit changes**.

## Étape 3 : Mettre en ligne sur Vercel
1. Va sur https://vercel.com (connecte-toi avec ton compte GitHub).
2. Clique sur **Add New...** > **Project**.
3. Sélectionne ton dépôt `mon-panel` et clique sur **Import**.
4. Déplie la section **Environment Variables** et ajoute ces 3 variables :
   - `NEXT_PUBLIC_SUPABASE_URL` -> Colle ton Project URL Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` -> Colle ta clé API Supabase
   - `ADMIN_PASSWORD` -> Choisis le mot de passe de ton choix pour ouvrir ton site
5. Clique sur **Deploy** et patiente ~1 minute : ton site est en ligne !
