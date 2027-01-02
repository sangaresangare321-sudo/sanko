# Continuité et autonomie SANNESS depuis Android

## Configuration de référence

- Appareil : itel City 100
- RAM physique déclarée : 8 Go
- Stockage déclaré : 256 Go
- Environnement : Android
- Dépôt : https://github.com/sangaresangare321-sudo/sanko
- Production : https://sanness.sangaresangare321-sudo.workers.dev/

Ce guide vise à permettre au propriétaire du projet de continuer les opérations essentielles sans ChatGPT et sans ordinateur personnel. Les services GitHub, Supabase et Cloudflare restent des dépendances externes : conserver les accès et les moyens de récupération de compte.

## Architecture recommandée sur téléphone

1. **Chrome (ou navigateur Android équivalent)** : ouvrir GitHub, GitHub Actions, Supabase et Cloudflare.
2. **GitHub Codespaces** : environnement principal de développement dans le cloud. Le téléphone sert d'écran et de clavier ; les commandes et compilations s'exécutent dans le Codespace. Utiliser l'affichage « site pour ordinateur » si nécessaire.
3. **Application GitHub** : notifications, Pull Requests, revues et suivi des contrôles. Pour les opérations avancées, utiliser le navigateur.
4. **Termux (facultatif)** : terminal local de secours. Installer depuis une source officielle et vérifier les instructions actuelles du projet Termux. Ne pas supposer que la compilation Next.js complète est confortable ou fiable sur le téléphone.
5. **Gestionnaire de mots de passe** : conserver les accès et codes de récupération. Ne jamais inscrire de secrets dans le dépôt, les issues ou les conversations.

## Démarrage et reprise dans Codespaces

1. Se connecter à son propre compte GitHub et ouvrir le dépôt.
2. Depuis le bouton **Code**, ouvrir l'onglet **Codespaces** et créer un Codespace sur la branche voulue.
3. Attendre que l'environnement soit prêt, puis ouvrir le terminal intégré.
4. Récupérer la branche principale et installer les dépendances avec les commandes du dépôt :
   ```bash
   git switch main
   git pull --ff-only
   npm ci
   ```
5. Lire les scripts réellement disponibles avant de lancer les contrôles :
   ```bash
   node -e "console.log(require('./package.json').scripts)"
   ```
   Si l'application web possède son propre `package.json`, lire aussi `apps/web/package.json`. Ne pas inventer un script : utiliser uniquement les noms présents dans ces fichiers et les workflows GitHub Actions.

Les Codespaces sont soumis aux quotas, à la facturation et aux limites du compte GitHub. Vérifier les paramètres de facturation avant de créer ou garder des environnements actifs. Arrêter ou supprimer les Codespaces inutilisés.

## Procédure standard pour une modification

Ne pas développer directement sur `main`.

```bash
git switch main
git pull --ff-only
git switch -c fix/description-courte
```

Après modification :

```bash
git status
git diff --check
git diff
```

Exécuter les scripts de lint, de typage et de build réellement déclarés dans le ou les fichiers `package.json`. Puis :

```bash
git add chemin/des/fichiers
git commit -m "Décrire la modification"
git push -u origin fix/description-courte
```

Créer une Pull Request vers `main` depuis l'interface GitHub. Lire le diff et attendre que tous les contrôles obligatoires soient verts. Ne jamais fusionner si un contrôle est rouge, ignoré ou encore en cours. En cas d'échec, ouvrir les journaux du job et corriger la cause sur la branche.

## Fusion et mise en production

Le projet dispose d'un workflow GitHub Actions qui publie sur Cloudflare Workers après fusion sur `main`.

1. Ouvrir **Pull requests**, sélectionner la PR et examiner les fichiers modifiés.
2. Vérifier les contrôles obligatoires et la protection de branche.
3. Fusionner uniquement lorsque les vérifications sont réussies.
4. Ouvrir **Actions**, sélectionner le workflow déclenché par le push sur `main`.
5. Attendre la fin du job de publication Cloudflare et des tests de fumée après déploiement.
6. Ouvrir l'URL de production et tester le parcours concerné sur le téléphone.
7. Consigner le SHA du commit, le résultat du workflow et le résultat du test réel.

Une PR fusionnée ne signifie pas à elle seule que la production est à jour. Ne déclarer « déployé » qu'après succès du job de publication et des contrôles après déploiement.

## Diagnostic rapide

- **Échec lint / TypeScript / build** : ouvrir le job GitHub Actions en échec, lire la première erreur utile, reproduire dans Codespaces, corriger sur la branche.
- **Échec du déploiement** : ne pas relancer aveuglément. Lire les logs du job Cloudflare, vérifier la configuration et les secrets requis, puis corriger la cause.
- **Site inaccessible après publication** : vérifier le statut du workflow, les journaux Cloudflare et les routes publiques. Ne pas modifier la base de données pour résoudre une panne de frontend sans preuve.
- **Erreur Supabase** : consulter les logs et l'état du projet. Examiner les migrations avant toute exécution ; ne jamais rejouer une migration distante à l'aveugle.
- **Régression en production** : arrêter les nouvelles modifications, identifier le dernier commit stable et suivre la procédure de restauration du workflow existant. Ne pas pousser de force sur `main`.

## Supabase : données et restauration

- Ouvrir https://supabase.com/dashboard et sélectionner le projet SANNESS.
- Vérifier l'état du projet, les logs, les migrations et les sauvegardes disponibles dans le plan actif.
- Confirmer régulièrement qu'une sauvegarde exploitable existe et que la procédure de restauration est comprise.
- Une sauvegarde du code GitHub ne sauvegarde pas les données Supabase.
- Ne jamais supprimer des tables, modifier des politiques RLS ou lancer une restauration en production sans vérifier l'impact et disposer d'une sauvegarde appropriée.
- Ne jamais copier de clés `service_role`, mots de passe ou secrets dans le dépôt ou une capture d'écran partagée.

## Cloudflare : production

- Ouvrir https://dash.cloudflare.com/ et choisir le compte puis Workers & Pages.
- Vérifier le Worker de SANNESS, les déploiements et les logs.
- Les secrets de déploiement doivent rester dans les paramètres sécurisés GitHub Actions / Cloudflare.
- Ne pas remplacer les secrets ni lancer une publication manuelle avant d'avoir identifié le workflow officiel du dépôt.
- Après toute publication, vérifier le workflow GitHub Actions et tester l'URL publique.

## Continuité des comptes

Conserver dans un gestionnaire de mots de passe :
- les identifiants de connexion GitHub, Supabase et Cloudflare ;
- les codes de récupération MFA ;
- les adresses e-mail de récupération ;
- les informations de facturation et de propriété des comptes.

Ne jamais mettre ces éléments dans ce document. Activer la double authentification et conserver les codes de récupération hors du téléphone lorsque c'est possible.

## Test de continuité à effectuer périodiquement

Sur le téléphone uniquement :
1. Ouvrir le dépôt depuis Chrome.
2. Créer ou reprendre un Codespace.
3. Lire les scripts du projet et exécuter les contrôles disponibles.
4. Créer une branche de test et une modification documentaire sans effet sur la production.
5. Ouvrir une PR et vérifier les contrôles.
6. Vérifier que le propriétaire sait retrouver les logs GitHub Actions et le tableau de bord Cloudflare.
7. Arrêter le Codespace après le test.

Ce test valide l'accès et la méthode. Il ne faut pas fusionner une modification de test inutile ni déclencher un déploiement de production pour simplement vérifier les accès.

## Limites et règle de sécurité

Un téléphone Android peut administrer le dépôt et piloter un environnement cloud, mais l'ergonomie sera plus limitée qu'un ordinateur (écran, clavier, multitâche). En cas d'opération risquée sur la base de données ou de panne de compte, privilégier la procédure documentée et les sauvegardes plutôt qu'une action improvisée.

**Règle de livraison SANNESS :** chaque changement doit être traçable (branche, commit, PR), vérifié (contrôles CI), fusionné de façon protégée, puis confirmé en production (publication et tests après déploiement).
