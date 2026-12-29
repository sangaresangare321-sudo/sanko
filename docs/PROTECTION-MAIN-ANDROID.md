# Protection de main et publication Android SANKO

Ce document décrit la politique de publication attendue. Les changements de workflows associés sont conçus pour être fusionnés par Pull Request ; ils ne modifient pas directement la production.

## Règles à appliquer dans GitHub

La protection de la branche `main` doit être activée dans **Settings → Rules → Rulesets → New branch ruleset**.

- Nom : `Protect production main`
- Cible : branche `main`
- Enforcement status : `Active`
- Require a pull request before merging : activé
- Required approvals : `0` si le dépôt n'a qu'un seul mainteneur (ne pas imposer une approbation impossible à obtenir)
- Require status checks to pass : activé
- Contrôle obligatoire : `check` (job du workflow `.github/workflows/web-check.yml`, désormais exécuté sur chaque Pull Request, même si elle ne modifie pas `apps/web`).
- Block force pushes : activé
- Restrict deletions : activé
- Require conversation resolution : recommandé
- Bypass list : vide, sauf nécessité d'administration documentée

Après activation, vérifier dans **Settings → Rules → Rulesets** que le ruleset est bien actif et que `main` est ciblée. Un fichier de documentation dans Git ne peut pas, à lui seul, activer les règles GitHub : cette configuration est une propriété du dépôt.

## Politique de publication APK

Le workflow `.github/workflows/build-apk.yml` est volontairement manuel.

1. Fusionner et valider le code Android/web sur `main`.
2. Ouvrir Actions → Build SANKO APK → Run workflow depuis `main`.
3. Saisir une nouvelle version au format `X.Y.Z`, par exemple `1.0.1`.
4. Le workflow refuse toute exécution depuis une autre branche.
5. Le workflow refuse une version/tag déjà existant.
6. Il vérifie le package Android et la signature APK.
7. Il publie un nouveau tag et une nouvelle Release ; les anciennes versions ne sont pas remplacées.

Le `versionCode` Android est dérivé du numéro d'exécution GitHub Actions du workflow, afin de progresser à chaque exécution de ce workflow. La version affichée et le tag utilisent la version fournie.

## Workflow AAB

Le workflow AAB est une validation manuelle depuis `main`. Il ne publie pas de Release et n'écrase aucun APK officiel.

## Limites et vérifications restantes

- Les outils de cette session permettent de préparer les modifications et une Pull Request, mais pas d'activer directement les règles de protection GitHub du dépôt. Un administrateur doit appliquer le ruleset décrit ci-dessus.
- Les URL des icônes Android historiques pointent encore vers GitHub Pages. Elles doivent être migrées vers des fichiers d'icônes servis par l'application Cloudflare après ajout/validation de ces fichiers dans `apps/web/public`. Ne pas déclarer cette migration terminée avant un test HTTP réel.
- Le domaine TWA de production est `sanko.sangaresangare321-sudo.workers.dev`. Les workflows Android ont été corrigés pour utiliser cette origine ; un nouvel AAB/APK doit être construit après intégration de la correction.
- Le fichier `/.well-known/assetlinks.json` doit être publié sur cette même origine avec l'empreinte du certificat App Signing réellement utilisé par Google Play. Le fichier de remplacement actuellement dans le dépôt n'est pas valide et le Digital Asset Links n'est pas encore vérifié.
- Ne pas fusionner cette Pull Request avant réussite des vérifications CI et activation du ruleset `main`.
