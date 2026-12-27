# SANKO 2.0 — Backlog technique priorisé

**Statut :** proposition de plan d'exécution, à valider  
**Périmètre :** préparation technique et sécurisation de la migration vers `apps/web`  
**Règle :** aucune tâche de ce backlog n'autorise à elle seule une modification de production ou une bascule de trafic.

## Principes d'exécution

- Travailler par petites branches dédiées et Pull Requests.
- Ne jamais pousser directement sur `main`.
- Ne pas manipuler de secrets dans les issues, commits, journaux ou captures.
- Ajouter une preuve vérifiable à chaque tâche : test, workflow, configuration non sensible ou procédure exécutée.
- Utiliser un projet Supabase de préproduction distinct pour les tests destructifs.
- Faire valider les changements d'accès, de confidentialité et de déploiement avant leur mise en production.

## Ordre de réalisation

### T0 — Gouvernance du dépôt

**Priorité : P0 · Bloquant avant toute accélération**

Tâches :
1. Définir les règles de protection de `main` (ou ruleset équivalent).
2. Exiger les contrôles CI de lint, typecheck et build avant fusion.
3. Interdire force-push et suppression de `main`.
4. Définir qui peut approuver et déclencher les déploiements.
5. Vérifier que les règles n'empêchent pas les automatisations nécessaires.

Critères d'acceptation :
- La configuration de protection est visible dans GitHub.
- Une PR ne peut pas être fusionnée si les contrôles requis échouent.
- Aucun secret n'est exposé dans les logs.
- Un test de fonctionnement des workflows est documenté.

Dépendances : aucune.  
Livrable : règles de dépôt documentées et captures non sensibles / vérification API.

### T1 — Dépendances reproductibles et CI

**Priorité : P0 · Bloquant avant préproduction**

Tâches :
1. Confirmer le gestionnaire de paquets réellement utilisé dans `apps/web`.
2. Générer et committer le lockfile correspondant.
3. Remplacer les installations non reproductibles par l'installation verrouillée dans CI.
4. Ajouter typecheck et tests automatisés disponibles.
5. Fixer les versions runtime Node et package manager.
6. Documenter les commandes locales et CI.

Critères d'acceptation :
- Une installation propre reproduit les dépendances du lockfile.
- Lint, typecheck et build passent sur une PR.
- Le workflow échoue correctement si une vérification échoue.
- Les versions d'exécution sont explicites.

Dépendances : T0 recommandé.  
Livrable : PR CI/dépendances avec workflow vert.

### T2 — Configuration de sécurité Supabase Auth

**Priorité : P0 · Risque d'identifiants**

Tâches :
1. Activer la protection contre les mots de passe compromis dans les paramètres Auth.
2. Vérifier les exigences de mot de passe et les limites de tentative.
3. Revoir les URL de redirection autorisées pour les domaines dev, préproduction et production.
4. Vérifier les fournisseurs OAuth et leur mode de publication.
5. Vérifier le cycle de vie des sessions, cookies, récupération de compte et MFA.
6. Documenter les procédures de récupération sans consigner de données sensibles.

Critères d'acceptation :
- Paramètres Auth confirmés dans le projet concerné.
- Connexion, inscription, récupération, OAuth et MFA testés en préproduction.
- Les redirections non autorisées sont refusées.
- Aucun secret OAuth n'est inclus dans le dépôt ou les logs.

Dépendances : domaine de préproduction défini.  
Livrable : matrice de configuration et résultats de tests.  
Attention : ne pas modifier les paramètres de production avant validation explicite et fenêtre de changement convenue.

### T3 — Tests d'autorisation RLS, Storage et Realtime

**Priorité : P0 · Bloquant avant exposition publique**

Tâches :
1. Établir un inventaire des tables, vues, fonctions RPC, buckets et canaux Realtime exposés.
2. Construire une matrice de rôles : propriétaire, autre utilisateur, abonné, non-abonné, bloqué, modérateur et compte suspendu.
3. Écrire des tests positifs et négatifs pour chaque opération sensible.
4. Vérifier les chemins Storage, l'accès aux médias privés et la suppression.
5. Vérifier les fonctions `SECURITY DEFINER`, leurs privilèges et leur `search_path`.
6. Vérifier l'isolation des conversations et événements Realtime.
7. Corriger les écarts uniquement dans une PR et après revue.

Critères d'acceptation :
- Aucun utilisateur non autorisé ne lit ou ne modifie les données d'un autre compte.
- Les blocages, suppressions et suspensions sont appliqués côté serveur.
- Les tests sont automatisés et exécutés sur un environnement isolé.
- Les migrations sont relues et réversibles lorsque cela est possible.

Dépendances : T2 et environnement Supabase de préproduction.  
Livrable : matrice d'accès, tests et rapport des résultats.

### T4 — Préproduction Cloudflare

**Priorité : P0 · Bloquant avant bascule**

Tâches :
1. Confirmer le mode de déploiement Next.js compatible avec le runtime Cloudflare retenu.
2. Définir un environnement de préproduction isolé.
3. Configurer les variables et secrets via le gestionnaire adapté, sans valeurs dans Git.
4. Déployer `apps/web` et vérifier les routes, assets et fonctions serveur.
5. Configurer domaine, TLS, cookies, OAuth et URL Supabase.
6. Ajouter logs, alertes et procédure de rollback.
7. Vérifier les limites de runtime, taille des bundles et compatibilité des dépendances.

Critères d'acceptation :
- Build et déploiement reproductibles.
- Parcours P0 accessibles sur le domaine de préproduction.
- Pas de secret exposé dans le bundle client, les logs ou le dépôt.
- Retour à la version précédente démontré.

Dépendances : T1, T2.  
Livrable : URL de préproduction, workflow et compte rendu de tests.

### T5 — Matrice de parité fonctionnelle

**Priorité : P0 · Bloquant avant bascule**

Tâches :
1. Comparer les parcours legacy et Next.js pour inscription, connexion, profil, publication, média, réactions, commentaires, favoris, messages, blocage et signalement.
2. Identifier pour chaque parcours : équivalent, partiel, absent ou non testé.
3. Ajouter les tests end-to-end des parcours critiques.
4. Tester les erreurs réseau, permissions caméra/micro, formats refusés, taille limite et reprise.
5. Décider explicitement si Stories et Marketplace sont hors périmètre de la première bascule.

Critères d'acceptation :
- Tous les parcours P0 sont équivalents ou disposent d'une décision produit documentée.
- Aucun parcours essentiel ne dépend d'une fonctionnalité absente.
- Tests sur Android et navigateurs mobiles réels.
- Les suppressions et signalements sont testés de bout en bout.

Dépendances : T4.  
Livrable : matrice de parité signée et suite de tests e2e.

### T6 — Médias, faible débit et performance

**Priorité : P1 · Avant pilote élargi**

Tâches :
1. Vérifier compression, dimensions et miniatures.
2. Éviter le chargement complet des flux ; mettre en place pagination et chargement différé.
3. Tester uploads interrompus, reprise, nettoyage des objets orphelins et quotas.
4. Mesurer les performances sur Android d'entrée de gamme et réseau dégradé.
5. Vérifier les coûts de stockage, transfert et exécution.

Critères d'acceptation :
- Budget de performance défini et mesuré.
- Les flux sont paginés.
- Les erreurs d'upload sont récupérables et compréhensibles.
- Les objets temporaires ou orphelins sont nettoyés selon une procédure sûre.

Dépendances : T4, T5.  
Livrable : rapport de performance et plan d'optimisation.

### T7 — Observabilité, sauvegardes et réponse aux incidents

**Priorité : P0 · Avant production**

Tâches :
1. Définir les événements techniques utiles et minimiser les données personnelles journalisées.
2. Configurer alertes sur erreurs serveur, authentification anormale et indisponibilité.
3. Vérifier la politique de sauvegarde Supabase.
4. Réaliser un exercice de restauration sur environnement isolé.
5. Écrire les procédures d'incident, de révocation de secrets et de retour arrière.
6. Définir les responsables et canaux d'escalade.

Critères d'acceptation :
- Une restauration est démontrée et chronométrée.
- Les alertes critiques sont testées.
- Les journaux ne contiennent ni tokens ni données sensibles inutiles.
- Le plan d'incident et le rollback sont documentés.

Dépendances : T4.  
Livrable : runbook opérationnel et preuve de restauration.

### T8 — Découverte avancée et identité SANKO 2.0

**Priorité : P1 · Après stabilisation P0**

Tâches :
1. Définir les métadonnées facultatives de langue, région, thèmes et compétences.
2. Concevoir l'expérience Ma Voix avec paramètres de visibilité.
3. Concevoir la découverte par langue, territoire, thème et talent.
4. Documenter les signaux de recommandation et les contrôles utilisateur.
5. Évaluer les risques de biais, d'exposition involontaire et de manipulation.
6. Tester avec des utilisateurs de plusieurs contextes africains.

Critères d'acceptation :
- Les champs personnels sont facultatifs et leur visibilité est contrôlable.
- Les recommandations respectent blocages, confidentialité et modération.
- L'expérience est testée avec de vrais utilisateurs.
- Les règles de classement sont documentées.

Dépendances : T5 et validation produit.  
Livrable : spécification et prototype testé.

## Tableau de pilotage

| ID | Chantier | Priorité | Bloque la migration |
|---|---|---|---|
| T0 | Gouvernance GitHub | P0 | Oui |
| T1 | Lockfile et CI | P0 | Oui |
| T2 | Auth et OAuth | P0 | Oui |
| T3 | RLS, Storage, Realtime | P0 | Oui |
| T4 | Préproduction Cloudflare | P0 | Oui |
| T5 | Parité fonctionnelle | P0 | Oui |
| T6 | Médias et performance | P1 | Pilote élargi |
| T7 | Sauvegarde et incidents | P0 | Oui |
| T8 | Découverte et Ma Voix | P1 | Non, après P0 |

## Ordre de lancement conseillé

1. T0 et T1 en premier.
2. Lancer T2 et préparer en parallèle l’inventaire de T3 ; exécuter les tests T3 lorsque l’environnement isolé et les comptes de test sont prêts.
3. T4 dès que le pipeline est reproductible.
4. T5 sur la préproduction.
5. T7 avant toute mise en production.
6. T6 avant élargissement du pilote.
7. T8 après stabilisation des parcours essentiels.

## Décisions et autorisations requises

- Ce backlog n'autorise pas la modification des paramètres de production.
- Toute migration SQL doit faire l'objet d'une PR distincte, d'une revue et d'un plan de retour.
- Les modifications de sécurité Auth en production doivent être planifiées et confirmées explicitement.
- La bascule de trafic nécessite une décision distincte et explicite.
- Les éléments marqués comme observés dans l'audit doivent être revérifiés avant exécution : l'état du dépôt et des services peut avoir évolué.

## Définition de « prêt pour migration »

La migration est « Go » uniquement lorsque tous les éléments P0 sont prouvés, les tests P0 passent, la restauration a été répétée, les écarts de parité sont acceptés explicitement et le responsable produit autorise la bascule. À défaut, la décision est « No-Go ».
