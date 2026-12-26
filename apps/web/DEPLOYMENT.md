# Déployer l’application web Sanko

L’application dans `apps/web` utilise Next.js avec rendu serveur et Supabase Auth. Elle doit être hébergée sur une plateforme compatible avec Next.js (par exemple Vercel). Le workflow GitHub Pages existant publie le site statique historique et ne déploie pas cette application Next.js.

## Configuration

1. Importer le dépôt GitHub `sangaresangare321-sudo/sanko` dans Vercel.
2. Définir le dossier racine du projet sur `apps/web`.
3. Garder le framework détecté comme Next.js et la commande de build `npm run build`.
4. Ajouter ces variables d’environnement pour Production, Preview et Development :

   - `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publishable Supabase (ou ancienne clé anon publique).

5. Dans Supabase > Authentication > URL Configuration :
   - définir le Site URL sur le domaine de production Vercel ;
   - ajouter `https://VOTRE-DOMAINE/auth/callback` aux Redirect URLs ;
   - en développement, ajouter `http://localhost:3000/auth/callback`.

Ne jamais utiliser la clé `service_role` dans une variable `NEXT_PUBLIC_*` ou dans le navigateur.

## Développement local

Dans `apps/web`, copier `.env.example` vers `.env.local`, remplir les deux variables publiques Supabase, puis exécuter :

```bash
npm install
npm run dev
```

Ouvrir ensuite http://localhost:3000.
