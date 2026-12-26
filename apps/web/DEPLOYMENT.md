# Déployer l’application web Sanko sur Cloudflare Workers

L’application dans `apps/web` utilise Next.js 15, le rendu serveur et Supabase Auth. Elle est configurée pour Cloudflare Workers avec l’adaptateur OpenNext.

> Le workflow GitHub Pages historique publie uniquement le site statique historique. Il ne déploie pas cette application Next.js.

## Configuration Cloudflare

Dans Cloudflare Workers, connecter le dépôt GitHub `sangaresangare321-sudo/sanko` et définir :

- **Root directory** : `apps/web`
- **Build command** : `npm run deploy`
- **Preview command** (si demandé) : `npm run preview`

Le script de déploiement exécute la compilation Next.js, adapte le résultat à Workers puis le déploie avec Wrangler.

Ajouter dans les variables d’environnement / secrets du projet Worker, pour Production et Preview :

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publishable Supabase (ou ancienne clé anon publique).

Ces deux variables sont publiques par conception et peuvent être intégrées au navigateur. Ne jamais ajouter la clé `service_role` à une variable `NEXT_PUBLIC_*`, au dépôt Git ou au navigateur.

## Supabase Auth

Dans Supabase > Authentication > URL Configuration :

- définir le Site URL sur le domaine de production Cloudflare ;
- ajouter `https://VOTRE-DOMAINE/auth/callback` aux Redirect URLs ;
- en développement, ajouter `http://localhost:3000/auth/callback`.

Après avoir obtenu le domaine Workers, remplacer `VOTRE-DOMAINE` par le vrai domaine.

## Développement local

Dans `apps/web`, copier `.env.example` vers `.env.local`, renseigner les deux variables publiques Supabase, puis exécuter :

```bash
npm install
npm run dev
```

Pour tester le runtime Cloudflare localement :

```bash
npm run preview
```

## Notes

- Le déploiement Cloudflare n’a pas encore été exécuté ni validé.
- Le fonctionnement réel de l’authentification, des routes et du schéma Supabase doit être testé après le premier déploiement.
- Les fonctionnalités sociales non encore développées ne deviennent pas opérationnelles du seul fait de l’hébergement.
