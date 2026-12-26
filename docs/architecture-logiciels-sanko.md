# Architecture logicielle de SANKO

Dernière vérification du dépôt : 26 décembre 2026.

Ce document décrit les technologies visibles dans le code et les workflows GitHub. Il sépare les éléments effectivement présents, les cibles configurées et les idées qui ne sont pas encore implémentées. Une dépendance présente dans le dépôt ne prouve pas à elle seule qu'un service est déployé en production.

## Vue d'ensemble

SANKO possède actuellement deux générations web dans le même dépôt :

1. **Le site web historique / PWA** : fichiers HTML, CSS et JavaScript à la racine (index.html, auth.js, extras.js, i18n.js, sw.js). Le workflow GitHub Pages publie cette version statique.
2. **La nouvelle application web** : apps/web, construite avec Next.js, React et TypeScript, connectée à Supabase. Elle a une configuration de déploiement Cloudflare Workers, mais le guide de déploiement précise que ce déploiement n'a pas encore été exécuté ni validé.

Il faut donc éviter de confondre la publication du site historique sur GitHub Pages avec le déploiement de la nouvelle application Next.js.

## 1. Ce que les membres voient : interfaces

| Couche | Technologie | État vérifié |
|---|---|---|
| Application web moderne | Next.js 15.5, React 19, TypeScript 5.7 | Présente dans apps/web |
| Navigation et pages | Next.js App Router | Pages présentes : fil, découverte, profils, messages, notifications, vidéos, communautés, marché, paramètres, sécurité… |
| Interface et styles | CSS, CSS global, composants React | Présents |
| Icônes | lucide-react | Dépendance installée |
| Site web historique | HTML, CSS, JavaScript | Présent à la racine |
| Expérience web installable | Web App Manifest et Service Worker | Fichiers présents à la racine |
| Android | Trusted Web Activity (TWA), générée avec Bubblewrap | Workflows de génération APK/AAB présents ; ce n'est pas une application Android native React Native |
| iPhone / iOS | Application native ou React Native | Aucun projet iOS/Expo identifié dans l'arborescence vérifiée |

**À retenir :** React est utilisé pour la nouvelle interface web. Le dépôt ne montre pas actuellement de base de code React Native/Expo pour une application iOS et Android partagée. Android repose sur l'emballage de l'expérience web en TWA.

## 2. La logique serveur et les données

| Couche | Technologie | État vérifié |
|---|---|---|
| Backend géré | Supabase | Projet référencé dans la configuration |
| Base de données | PostgreSQL via Supabase | Migrations SQL présentes |
| Authentification | Supabase Auth, intégration @supabase/ssr et @supabase/supabase-js | Intégration dans l'application web |
| Sessions côté serveur | Middleware Next.js et cookies Supabase | Code présent |
| Temps réel | Supabase Realtime / Postgres Changes | Utilisé par l'écran de messagerie pour recevoir les nouveaux messages |
| Accès aux données | Client Supabase côté serveur et navigateur | Code présent |
| API personnalisée | Supabase Edge Functions | Une fonction delete-account est configurée ; ne pas en déduire que toute la logique passe par des serveurs maison |

### Données et sécurité

- Les migrations montrent des tables et politiques de sécurité PostgreSQL, notamment pour les annonces du marché.
- Le Row Level Security (RLS) est utilisé pour limiter les accès aux données.
- Des contrôles d'authentification renforcée (MFA / niveau AAL2) sont présents dans les migrations et le middleware.
- Les clés publiques Supabase peuvent être exposées au navigateur selon la configuration ; une clé secrète service_role ne doit jamais être publiée dans le code client.
- Supabase Storage fait partie des services disponibles dans la plateforme Supabase ; l'étendue de son usage réel et la configuration de ses buckets doivent être vérifiées séparément avant de les déclarer opérationnels.

SANKO n'utilise pas, d'après le code examiné, les technologies propriétaires Facebook telles que Hack ou TAO, ni une base MySQL maison. PostgreSQL/Supabase répond aux besoins actuels sans construire une infrastructure de données propriétaire.

## 3. Photos, vidéos et fichiers

- Le dépôt contient des interfaces et routes liées aux vidéos, aux publications et au marché.
- Supabase est le backend retenu ; son service Storage peut héberger les médias.
- La présence d'une interface d'envoi ou d'une dépendance ne suffit pas à confirmer les limites, règles d'accès, transformations vidéo, CDN ou sauvegardes en production.
- Aucun système propriétaire de traitement vidéo comparable à l'infrastructure de Facebook n'est identifié.

**À faire avant une montée en charge :** documenter les buckets, leurs politiques RLS, les tailles maximales, formats autorisés, stratégie de compression, diffusion et suppression des médias.

## 4. Intelligence artificielle, classement et modération

| Fonction | État vérifié |
|---|---|
| Classement du fil | Logique applicative simple : ordre chronologique, priorité aux comptes suivis dans « Pour vous » ; préférences locales de masquage et de réduction |
| Modèle de recommandation entraîné | Non identifié |
| PyTorch ou modèle ML maison | Non identifié |
| Assistant SANKO | Documentation d'un assistant guidé local, déterministe, fondé sur une FAQ et des modèles ; ce n'est pas un modèle génératif |
| Modération | Signalements, contrôles et interface de gestion présents ; cela ne prouve pas l'existence d'une modération IA automatique |
| Reconnaissance d'images | Aucun système automatique identifié dans le code examiné |

La personnalisation du fil doit rester compréhensible : expliquer pourquoi un contenu apparaît, permettre de le masquer ou de réduire les publications d'un membre, et offrir la réinitialisation des préférences. Les préférences actuellement décrites dans les contrôles du fil sont conservées dans le navigateur, pas synchronisées comme un profil d'intérêts serveur.

## 5. Sécurité et protection des membres

Les éléments repérés dans le dépôt comprennent :

- authentification Supabase et gestion des sessions ;
- MFA et vérification du niveau d'assurance lorsque requis ;
- politiques RLS et migrations de durcissement ;
- consentement aux cookies et paramètres associés ;
- signalement, blocage et interface de modération ;
- pages de confidentialité, conditions et sécurité des mineurs.

Ces éléments constituent des mécanismes applicatifs. Ils ne remplacent pas un audit complet, des tests d'intrusion, une supervision opérationnelle ni une procédure humaine de réponse aux incidents.

## 6. Hébergement, livraison et qualité

| Outil | Rôle | État vérifié |
|---|---|---|
| GitHub | Dépôt de code, branches et revues | Utilisé |
| GitHub Actions | Vérifications automatiques et workflows de publication | Workflows présents |
| GitHub Pages | Publication du site statique historique | Workflow configuré sur les changements de main |
| Cloudflare Workers + OpenNext + Wrangler | Cible de déploiement de la nouvelle app Next.js | Configuration présente ; déploiement non validé selon apps/web/DEPLOYMENT.md |
| Render | Configuration de site statique | Fichier render.yaml présent ; service actif non confirmé |
| ESLint et TypeScript | Qualité et vérifications du code | Dépendances et scripts présents |
| Node.js 22 | Environnement CI web | Utilisé par le workflow de vérification |
| Android SDK, Java 17 et Bubblewrap | Génération des paquets Android TWA | Workflow présent ; génération dépend des secrets de signature |

Les workflows de construction Android nécessitent des secrets de signature GitHub. Leur présence dans la configuration ne garantit pas qu'un APK récent a été généré ou publié.

## 7. Langages et bibliothèques principaux

- **TypeScript / JavaScript** : logique de l'application moderne et scripts web.
- **React** : composants d'interface.
- **HTML / CSS** : structure et présentation du site historique et des interfaces.
- **SQL** : schéma PostgreSQL, migrations et politiques d'accès.
- **JSON / YAML** : configuration des services et workflows.

## 8. Ce que SANKO n'a pas besoin de construire maintenant

À la différence de Facebook à très grande échelle, SANKO n'a pas besoin de créer immédiatement :

- son propre langage serveur ;
- sa propre base de données distribuée ;
- son propre moteur de stockage de médias ;
- son propre framework d'interface ;
- un modèle d'intelligence artificielle entraîné sur mesure.

Les services gérés et les outils open source réduisent les coûts et la charge d'exploitation pendant la croissance.

## 9. Priorités techniques recommandées

1. **Clarifier la version web de référence** : décider comment faire cohabiter le site historique et apps/web, puis éviter les fonctionnalités divergentes.
2. **Finaliser et valider un seul parcours de déploiement** pour Next.js, avec domaine, variables d'environnement, URL de retour Auth et vérification en production.
3. **Vérifier les médias** : buckets Storage, politiques d'accès, limites d'upload, compression et suppression.
4. **Renforcer l'observabilité** : erreurs serveur/client, alertes, disponibilité, sauvegardes et procédure de restauration.
5. **Tester les parcours critiques** : inscription, connexion, MFA, publication, suivi, messages, notifications, blocage, signalement et suppression de compte.
6. **Préparer le mobile iOS** seulement après avoir stabilisé les API et les parcours web ; choisir explicitement entre une PWA, une TWA et une vraie application React Native.
7. **Faire évoluer les recommandations progressivement** : commencer par des règles explicables et des préférences explicites, mesurer leur qualité et leur impact avant tout modèle ML.

## Conclusion

La pile actuelle de SANKO est pragmatique : **Next.js + React + TypeScript pour l'application moderne, Supabase/PostgreSQL pour les données et l'authentification, GitHub/GitHub Actions pour le code et l'automatisation, et Cloudflare Workers comme cible configurée pour la nouvelle application web.** Le site historique possède aussi une publication GitHub Pages et une chaîne Android TWA.

Cette architecture suffit pour construire et faire évoluer SANKO à son stade actuel. La priorité n'est pas d'inventer des technologies propriétaires : c'est de consolider les deux générations web, valider le déploiement de la nouvelle application, sécuriser les médias et tester les parcours réels.
