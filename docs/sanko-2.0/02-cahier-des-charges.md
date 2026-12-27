# SANKO 2.0 — Cahier des charges produit et technique

**Statut :** document de cadrage initial à valider  
**Produit :** SANKO  
**Application cible :** `apps/web` (Next.js / React / TypeScript)  
**Backend existant :** Supabase  
**Déploiement cible à valider :** Cloudflare Workers  
**Public prioritaire :** Afrique, avec ouverture internationale

## 1. Objectifs

- Faire de SANKO un espace d’expression, de découverte et de création.
- Améliorer la découverte au-delà du réseau immédiat de l’utilisateur.
- Donner une place visible aux langues, cultures, territoires et talents.
- Renforcer la confiance, la sécurité, la confidentialité et la modération.
- Concevoir une expérience mobile-first adaptée aux connexions variables.
- Évoluer progressivement vers un écosystème de communautés, talents, événements et collaborations.

## 2. Publics et besoins

- **Créateurs et artistes :** publier, présenter un portfolio, être découverts.
- **Jeunes et étudiants :** apprendre, s’exprimer, rencontrer des communautés.
- **Associations et communautés :** fédérer des membres et partager des initiatives.
- **Professionnels et porteurs de projets :** présenter des compétences et trouver des collaborateurs.
- **Curieux et publics internationaux :** découvrir des personnes, idées et cultures.

Les besoins exacts devront être confirmés par entretiens et tests auprès d’utilisateurs de plusieurs pays, langues, niveaux de connexion et catégories d’appareils.

## 3. Principes d’expérience

- Mobile-first, responsive et utilisable au clavier.
- Parcours simples, libellés clairs et états vides utiles.
- Chargement progressif, pagination et médias optimisés.
- Contrôle utilisateur sur visibilité, notifications et données.
- Recommandations explicables, diversifiées et contrôlables.
- Modération accessible et mécanismes de recours.
- Cible d’accessibilité : WCAG 2.2 AA, à vérifier par audit.

## 4. Navigation cible

Navigation principale :
1. Accueil
2. Découvrir
3. Créer
4. Communautés
5. Profil

Messages et notifications restent accessibles depuis l’en-tête et des raccourcis persistants. Talents et événements pourront d’abord être accessibles depuis Découvrir et les communautés, avant d’obtenir éventuellement des entrées dédiées.

## 5. Univers fonctionnels

### 5.1 SANKO Expression — priorité P0

- Publications texte, image et vidéo.
- Prévisualisation avant publication.
- Édition et suppression selon les droits.
- Réactions, commentaires, favoris et partage.
- Signalement depuis les contenus.
- Gestion des médias : limites, formats, progression, erreurs et suppression des fichiers orphelins.

**Critères d’acceptation :** un utilisateur autorisé peut créer, consulter, modifier ou supprimer son contenu selon les règles définies ; un autre compte ne peut pas accéder à un média privé sans autorisation ; les erreurs réseau sont explicites et récupérables.

### 5.2 SANKO Découverte — priorité P0 (socle), P1 (découverte avancée)

**Socle P0 :**
- Découverte de personnes et de contenus accessibles à l’utilisateur.
- Recherche simple par mots-clés.
- Filtres de base compréhensibles et réinitialisables.
- Résultats paginés respectant visibilité, blocages et décisions de modération.

**Évolutions P1 :**
- Recherche et filtres avancés par thèmes, langues et territoires.
- Recommandations diversifiées au-delà des abonnements.
- Explication des principaux signaux de recommandation.
- Contrôles pour masquer un contenu et ajuster les préférences.

**Critères d’acceptation P0 :** aucun résultat ne contourne les paramètres de visibilité, les blocages ou les décisions de modération ; la pagination évite le chargement massif.

### 5.3 SANKO Ma Voix — priorité P1

- Photo, nom d’affichage et présentation.
- Pays/région et langues déclarées, avec contrôle de visibilité.
- Compétences, centres d’intérêt et domaines de création.
- Liens, projets et portfolio.
- Objectifs : apprendre, partager, collaborer, proposer un service.
- Paramètres de confidentialité par champ lorsque pertinent.

### 5.4 SANKO Communautés — priorité P1

- Création et découverte de communautés.
- Règles, rôles, administrateurs et modérateurs.
- Publications et discussions.
- Signalement, sanctions graduées et recours.
- Prévention du spam et gestion des invitations.

### 5.5 SANKO Talents — priorité P2

- Portfolio et présentation des réalisations.
- Compétences et services proposés.
- Demandes de collaboration.
- Contrôles anti-fraude et signalement.
- Pas de promesse de mise en relation garantie.

### 5.6 SANKO Événements — priorité P2

- Création d’événements et informations pratiques.
- Inscription et gestion des participants.
- Notifications utiles.
- Billetterie uniquement après étude juridique, financière et opérationnelle.

### 5.7 SANKO Messages — maintien et amélioration

- Conversations privées et règles de participation.
- Notifications et états de lecture selon choix produit.
- Blocage et signalement.
- Contrôles d’accès stricts et tests inter-comptes.

## 6. Priorisation

- **P0 — indispensable à la bascule :** authentification, profils de base, publication texte/photo/vidéo, fil, réactions, commentaires, découverte initiale (personnes/contenus et recherche simple), messages, signalements, blocage, suppression et confidentialité.
- **P1 — consolidation de l’identité :** Ma Voix, communautés abouties, découverte avancée par langue/région/thème, recommandations explicables, carnet de création et brouillons.
- **P2 — extension écosystème :** talents, collaborations, événements et services complémentaires.

Ne pas lancer tous les univers simultanément. La qualité de l’expression et de la découverte prime.

## 7. Exigences non fonctionnelles

### Performance et connectivité
- Images redimensionnées et compressées côté serveur ou pipeline maîtrisé.
- Formats modernes lorsque compatibles.
- Miniatures vidéo et chargement différé.
- Pagination systématique des flux.
- Mise en cache avec invalidation correcte.
- États de chargement, reprise et erreurs réseau.
- Tests sur appareils Android d’entrée de gamme et réseaux limités.

### Internationalisation
- Préparer le français, l’anglais, le portugais et l’espagnol.
- Ajouter des langues africaines selon recherche utilisateur et capacité de modération.
- Ne pas supposer qu’une langue déclarée correspond à l’identité ou au lieu d’une personne.
- Vérifier dates, nombres, fuseaux horaires et caractères Unicode.

### Accessibilité
- Cible WCAG 2.2 AA.
- Navigation clavier, focus visible, contrastes, alternatives textuelles.
- Sous-titres ou alternatives aux contenus audiovisuels lorsque possible.
- Ne pas transmettre une information uniquement par la couleur.

### Sécurité et confidentialité
- RLS activée et testée sur toutes les tables exposées.
- Contrôles d’accès côté serveur, pas seulement dans l’interface.
- MFA et protection des identifiants.
- Validation stricte des fichiers et limites d’upload.
- Protection contre XSS, CSRF, injections, abus et automatisation malveillante.
- Secrets uniquement dans les gestionnaires de secrets.
- Journalisation minimale, sans données sensibles inutiles.
- Export et suppression des données selon les obligations applicables.
- Références de travail : OWASP ASVS 5.0 et principes de minimisation des données.
- Analyse des obligations légales pays par pays avant extension commerciale.

### Modération et protection des personnes
- Règles communautaires publiques.
- Signalement accessible et traitement traçable.
- Mesures contre harcèlement, usurpation, spam et contenus dangereux.
- Détection automatisée des médias à étudier, avec contrôle humain et procédure de recours.
- Protections adaptées aux mineurs à concevoir avant de cibler activement ce public.
- Les décisions de modération doivent être cohérentes, proportionnées et documentées.

## 8. Architecture cible

- `apps/web` devient la cible frontend principale après validation.
- Supabase conserve Auth, PostgreSQL, RLS, Storage et Realtime.
- Les domaines fonctionnels doivent être séparés en modules avec contrats documentés.
- Cloudflare Workers est la cible de déploiement à confirmer par un build et des tests réels.
- PWA et expérience Android sont prioritaires ; décision iOS ultérieure.
- Tests unitaires, intégration, end-to-end et contrôles de sécurité dans CI.
- Environnements distincts : développement, préproduction et production.
- Aucun secret ni donnée réelle ne doit être copié dans les environnements de test.

## 9. Migration

L’application statique actuelle reste disponible pendant la transition. La migration n’est autorisée qu’après :
- parité des parcours P0 ;
- validation sécurité et confidentialité ;
- déploiement de préproduction ;
- tests mobiles et faible débit ;
- plan de sauvegarde et retour arrière ;
- validation des redirections, domaines et OAuth ;
- validation opérationnelle et accord explicite avant bascule.

## 10. Mesures de succès

- Activation : utilisateurs qui complètent une première action significative.
- Rétention D7 et D30.
- Créations originales et récurrence de création.
- Découvertes au-delà du réseau existant.
- Communautés actives et interactions constructives.
- Collaborations initiées.
- Délai et qualité du traitement des signalements.
- Taux d’erreurs, temps de chargement et réussite des uploads.
- Indicateur qualitatif : personnes qui déclarent avoir été découvertes, entendues ou avoir concrétisé une initiative grâce à SANKO.

## 11. Questions ouvertes à valider

- Pays et segments prioritaires pour le pilote.
- Règles exactes de visibilité par défaut.
- Politique d’âge et protections des mineurs.
- Modèle de recommandation et niveau d’explicabilité.
- Politique de conservation et de suppression des médias.
- Modèle de modération, langues couvertes et délais cibles.
- Nom de domaine et stratégie de migration OAuth.
- Budget et limites d’usage Supabase/Cloudflare.
- Place future de la marketplace dans l’écosystème.

Ce document cadre la direction produit ; il ne constitue pas une validation juridique, un audit de sécurité exhaustif ni une spécification finale de chaque écran.
