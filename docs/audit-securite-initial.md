# Audit de sécurité SANKO — état initial
Date : 26 décembre 2026
Projet Supabase : SANKO (nwukbnpbltriuzcjkkly), région eu-west-1.

## Vérifications réalisées
- Projet Supabase : ACTIVE_HEALTHY.
- Schéma public : 24 tables recensées ; 24/24 ont RLS activé ; aucune table publique sans RLS détectée.
- Contrôle structurel ciblé des politiques : aucune condition manquante détectée sur les commandes SELECT/DELETE (USING) et INSERT/UPDATE (WITH CHECK). Cela ne remplace pas une revue métier de chaque règle.
- Vue public.profils_publics : security_invoker=true confirmé.
- Plusieurs fonctions SECURITY DEFINER existent dans le schéma privé. Elles doivent être revues individuellement (auth.uid(), search_path, ACL EXECUTE et exposition du schéma). Leur présence seule ne prouve pas une vulnérabilité.
- Supabase Security Advisor : avertissement auth_leaked_password_protection — protection contre les mots de passe compromis désactivée. À activer dans les paramètres Auth du projet.
- Le middleware Next.js utilise Supabase SSR et auth.getUser(). Les fichiers client inspectés utilisent uniquement NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.

## Actions prioritaires restantes
1. Activer la protection contre les mots de passe compromis dans Supabase Auth.
2. Vérifier confirmation email, politique de mot de passe, MFA, durée de session et limites anti-abus.
3. Auditer les définitions et ACL de chaque fonction SECURITY DEFINER ; révoquer les exécutions inutiles à PUBLIC/anon.
4. Revoir les règles métier des conversations, messages, médias, notifications, signalements et communautés.
5. Tester avec plusieurs comptes (propriétaire, autre utilisateur, anonyme, administrateur) et contrôler Storage.
6. Mettre en place surveillance, alertes et procédure de réponse aux incidents.

## Limites
État initial basé sur des requêtes SQL en lecture seule, le Security Advisor et les fichiers consultés. Ce n'est pas un test d'intrusion. Aucun changement de schéma ou de permission Supabase n'a été appliqué pendant cet audit. Les alertes de nouvelle connexion, la révocation des sessions et les limites de tentatives restent à vérifier.
