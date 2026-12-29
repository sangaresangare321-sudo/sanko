# Revue ARTCI — protection des données et transferts internationaux

> Document de préparation interne. Ce n’est pas un avis juridique et il ne prouve pas qu’une déclaration ou autorisation a été obtenue. Le responsable du traitement doit confirmer la situation avec l’ARTCI ou un conseil ivoirien avant une diffusion publique plus large.

## Constat technique

- Le projet Supabase SANKO est configuré dans la région `eu-west-1` (Irlande).
- Supabase y héberge l’authentification, la base PostgreSQL et le stockage des médias.
- Cloudflare Workers diffuse l’application et peut traiter des données techniques de connexion via son réseau mondial.
- GitHub Pages héberge certaines pages publiques.
- Les données concernées comprennent notamment les identifiants et e-mails, profils, publications, photos/vidéos, messages privés, signalements, journaux techniques et données de sécurité.

Ces éléments indiquent qu’une partie des données peut être traitée ou hébergée hors de Côte d’Ivoire et hors de l’espace CEDEAO. Ne pas supposer que le simple fait d’utiliser un hébergeur européen suffit à satisfaire les formalités locales.

## Points ARTCI à confirmer

Le site officiel de l’Autorité de Protection indique notamment :
- le responsable du traitement doit déclarer le traitement ou demander l’autorisation préalable selon le cas ;
- les personnes morales doivent désigner un correspondant à la protection des données ;
- les personnes concernées doivent être informées de l’identité du responsable, des finalités, catégories de données, destinataires, droits, durées de conservation et transferts éventuels ;
- une procédure/formalité distincte existe pour les transferts de données à caractère personnel hors de l’espace CEDEAO.

Sources officielles :
- Obligations du responsable du traitement : https://www.autoritedeprotection.ci/obligation-du-responsable-du-traitement/
- Formulaires ARTCI (déclaration, autorisation, transfert hors CEDEAO) : https://www.autoritedeprotection.ci/documents/
- Auto-évaluation des traitements et transferts : https://www.autoritedeprotection.ci/auto-evaluation/
- FAQ de l’Autorité : https://www.autoritedeprotection.ci/faqdcp/

## Actions requises avant lancement public

1. Identifier le responsable du traitement sous son identité juridique réelle (personne physique ou morale), son adresse de contact et, le cas échéant, son représentant.
2. Confirmer si une déclaration préalable ou une autorisation ARTCI est requise pour les traitements SANKO et obtenir/référencer le récépissé ou la décision correspondante.
3. Confirmer avec l’ARTCI si l’hébergement Supabase en Irlande et le traitement réseau Cloudflare impliquent une autorisation préalable de transfert hors CEDEAO ; obtenir l’autorisation si nécessaire ou revoir l’architecture.
4. Si le responsable est une personne morale, désigner formellement le correspondant à la protection des données et publier un contact surveillé.
5. Vérifier les contrats de sous-traitance, clauses de protection des données, sous-traitants ultérieurs et engagements de sécurité de Supabase, Cloudflare et GitHub.
6. Mettre à jour la politique de confidentialité pour nommer le responsable réel, décrire les transferts effectifs et leurs garanties, les destinataires, les durées de conservation et les modalités d’exercice des droits.
7. Documenter la procédure d’accès, rectification, opposition, effacement et traitement des demandes externes de suppression.

## État

- [ ] Identité juridique du responsable confirmée.
- [ ] Correspondant à la protection des données désigné si requis.
- [ ] Déclaration/autorisation de traitement ARTCI confirmée.
- [ ] Autorisation de transfert hors CEDEAO confirmée ou architecture adaptée.
- [ ] Contrats et garanties des sous-traitants vérifiés.
- [ ] Politique publique alignée sur les transferts réels.
