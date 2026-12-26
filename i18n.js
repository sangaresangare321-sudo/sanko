/* SANKO internationalisation — FR, EN, ES, PT. No external service or secret required. */
(function () {
  "use strict";
  const STORAGE_KEY = "sankoLanguage";
  const translations = {
    "Mon profil": ["My profile", "Mi perfil", "Meu perfil"],
    "Mes amis": ["My friends", "Mis amigos", "Meus amigos"],
    "Messages": ["Messages", "Mensajes", "Mensagens"],
    "Groupes": ["Groups", "Grupos", "Grupos"],
    "Notifications": ["Notifications", "Notificaciones", "Notificações"],
    "Paramètres généraux": ["General settings", "Ajustes generales", "Configurações gerais"],
    "Confidentialité et sécurité": ["Privacy and security", "Privacidad y seguridad", "Privacidade e segurança"],
    "Personnes bloquées": ["Blocked people", "Personas bloqueadas", "Pessoas bloqueadas"],
    "Espace Fondateur": ["Founder area", "Espacio del fundador", "Área do fundador"],
    "Aide": ["Help", "Ayuda", "Ajuda"],
    "Se déconnecter": ["Log out", "Cerrar sesión", "Terminar sessão"],
    "Fermer": ["Close", "Cerrar", "Fechar"],
    "Connexion à SANKO": ["Log in to SANKO", "Iniciar sesión en SANKO", "Entrar no SANKO"],
    "Email": ["Email", "Correo electrónico", "E-mail"],
    "Mot de passe": ["Password", "Contraseña", "Palavra-passe"],
    "👁️ Voir / masquer le mot de passe": ["👁️ Show / hide password", "👁️ Mostrar / ocultar contraseña", "👁️ Mostrar / ocultar palavra-passe"],
    "Se connecter": ["Log in", "Iniciar sesión", "Entrar"],
    "Créer un compte": ["Create an account", "Crear una cuenta", "Criar uma conta"],
    "J'accepte les Conditions d'utilisation et les Règles de la communauté de SANKO.": ["I agree to SANKO's Terms of Use and Community Guidelines.", "Acepto los Términos de uso y las Normas de la comunidad de SANKO.", "Aceito os Termos de utilização e as Regras da comunidade da SANKO."],
    "Conditions d'utilisation": ["Terms of Use", "Términos de uso", "Termos de utilização"],
    "Politique de confidentialité": ["Privacy Policy", "Política de privacidad", "Política de privacidade"],
    "Suppression du compte": ["Account deletion", "Eliminar cuenta", "Eliminar conta"],
    "🚩 Signaler": ["🚩 Report", "🚩 Denunciar", "🚩 Denunciar"],
    "🚫 Bloquer": ["🚫 Block", "🚫 Bloquear", "🚫 Bloquear"],
    "Discuter": ["Chat", "Chatear", "Conversar"],
    "Confidentialité": ["Privacy", "Privacidad", "Privacidade"],
    "Mot de passe oublié": ["Forgot password", "¿Olvidaste tu contraseña?", "Esqueceu a palavra-passe?"],
    "Nom": ["Last name", "Apellido", "Apelido"],
    "Prénom": ["First name", "Nombre", "Nome"],
    "Téléphone (privé)": ["Phone (private)", "Teléfono (privado)", "Telefone (privado)"],
    "Email (privé)": ["Email (private)", "Correo (privado)", "E-mail (privado)"],
    "Genre": ["Gender", "Género", "Género"],
    "Homme": ["Man", "Hombre", "Homem"],
    "Femme": ["Woman", "Mujer", "Mulher"],
    "Âge": ["Age", "Edad", "Idade"],
    "Paramètres généraux": ["General settings", "Ajustes generales", "Configurações gerais"],
    "Personnalise ton compte et ton expérience SANKO.": ["Customize your SANKO account and experience.", "Personaliza tu cuenta y experiencia SANKO.", "Personalize a sua conta e experiência SANKO."],
    "Langue / Language": ["Language / Idioma", "Idioma / Language", "Idioma / Language"],
    "Choisis la langue de ton application SANKO.": ["Choose your SANKO app language.", "Elige el idioma de tu aplicación SANKO.", "Escolha o idioma da sua aplicação SANKO."],
    "Langue de l'application": ["App language", "Idioma de la aplicación", "Idioma da aplicação"],
    "Compte": ["Account", "Cuenta", "Conta"],
    "Numéro de téléphone (privé)": ["Phone number (private)", "Número de teléfono (privado)", "Número de telefone (privado)"],
    "Enregistrer mon numéro": ["Save my number", "Guardar mi número", "Guardar o meu número"],
    "🔑 Modifier mon mot de passe": ["🔑 Change my password", "🔑 Cambiar mi contraseña", "🔑 Alterar a minha palavra-passe"],
    "✨ Préférences de SANKO FLOW": ["✨ SANKO FLOW preferences", "✨ Preferencias de SANKO FLOW", "✨ Preferências do SANKO FLOW"],
    "Fil affiché par défaut": ["Default feed", "Feed predeterminado", "Feed predefinido"],
    "Mon Flow": ["My Feed", "Mi feed", "Meu Feed"],
    "Communauté": ["Community", "Comunidad", "Comunidade"],
    "Découvertes": ["Discover", "Descubrir", "Descobrir"],
    "Récent": ["Recent", "Reciente", "Recente"],
    "Favoriser les personnes suivies": ["Prioritize people you follow", "Priorizar a las personas que sigues", "Dar prioridade às pessoas que segue"],
    "Afficher davantage de photos et vidéos": ["Show more photos and videos", "Mostrar más fotos y vídeos", "Mostrar mais fotos e vídeos"],
    "Limiter les publications d'une même personne": ["Limit posts from the same person", "Limitar publicaciones de una misma persona", "Limitar publicações da mesma pessoa"],
    "Enregistrer mes préférences": ["Save my preferences", "Guardar mis preferencias", "Guardar as minhas preferências"],
    "🔒 Confidentialité": ["🔒 Privacy", "🔒 Privacidad", "🔒 Privacidade"],
    "Visibilité de mon profil": ["Profile visibility", "Visibilidad del perfil", "Visibilidade do perfil"],
    "Public": ["Public", "Público", "Público"],
    "Amis seulement": ["Friends only", "Solo amigos", "Apenas amigos"],
    "Privé": ["Private", "Privado", "Privado"],
    "Enregistrer la confidentialité": ["Save privacy settings", "Guardar privacidad", "Guardar privacidade"],
    "Voir les informations de sécurité": ["View security information", "Ver información de seguridad", "Ver informações de segurança"],
    "🔔 Notifications": ["🔔 Notifications", "🔔 Notificaciones", "🔔 Notificações"],
    "Consulte les alertes reçues sur tes activités SANKO.": ["Review alerts about your SANKO activity.", "Consulta las alertas de tu actividad en SANKO.", "Consulte os alertas da sua atividade no SANKO."],
    "Consulter mes notifications": ["View my notifications", "Ver mis notificaciones", "Ver as minhas notificações"],
    "Les préférences de notifications par type et les alertes push seront ajoutées dans une prochaine étape.": ["Notification preferences and push alerts will be added in a later update.", "Las preferencias de notificaciones y alertas push se añadirán más adelante.", "As preferências de notificações e os alertas push serão adicionados numa próxima atualização."],
    "🎨 Apparence": ["🎨 Appearance", "🎨 Apariencia", "🎨 Aparência"],
    "🌙 Mode sombre / clair": ["🌙 Dark / light mode", "🌙 Modo oscuro / claro", "🌙 Modo escuro / claro"],
    "Enregistrer le profil": ["Save profile", "Guardar perfil", "Guardar perfil"],
    "Mes publications": ["My posts", "Mis publicaciones", "As minhas publicações"],
    "Publier": ["Post", "Publicar", "Publicar"],
    "Partager": ["Share", "Compartir", "Partilhar"],
    "Commenter": ["Comment", "Comentar", "Comentar"],
    "J'aime": ["Like", "Me gusta", "Gosto"],
    "Accueil": ["Home", "Inicio", "Início"],
    "Rechercher": ["Search", "Buscar", "Pesquisar"],
    "Story": ["Story", "Historia", "Story"],
    "Stories": ["Stories", "Historias", "Stories"],
    "Envoyer": ["Send", "Enviar", "Enviar"],
    "Annuler": ["Cancel", "Cancelar", "Cancelar"],
    "Enregistrer": ["Save", "Guardar", "Guardar"],
    "Supprimer": ["Delete", "Eliminar", "Eliminar"],
    "Modifier": ["Edit", "Editar", "Editar"],
    "Chargement...": ["Loading...", "Cargando...", "A carregar..."],
    "Aucun résultat": ["No results", "Sin resultados", "Sem resultados"],
    "Aucune publication pour le moment.": ["No posts yet.", "Todavía no hay publicaciones.", "Ainda não há publicações."],
    "Compte créé avec succès.": ["Account created successfully.", "Cuenta creada correctamente.", "Conta criada com sucesso."],
    "Préférences enregistrées sur cet appareil et ce compte.": ["Preferences saved on this device and account.", "Preferencias guardadas en este dispositivo y cuenta.", "Preferências guardadas neste dispositivo e conta."],
    "Le monde se connecte.": ["The world connects.", "El mundo se conecta.", "O mundo conecta-se."],
    "👤 Mon profil": ["👤 My profile", "👤 Mi perfil", "👤 Meu perfil"],
    "👥 Mes amis": ["👥 My friends", "👥 Mis amigos", "👥 Meus amigos"],
    "💬 Messages": ["💬 Messages", "💬 Mensajes", "💬 Mensagens"],
    "👨‍👩‍👧 Groupes": ["👨‍👩‍👧 Groups", "👨‍👩‍👧 Grupos", "👨‍👩‍👧 Grupos"],
    "⚙️ Paramètres généraux": ["⚙️ General settings", "⚙️ Ajustes generales", "⚙️ Configurações gerais"],
    "🔒 Confidentialité et sécurité": ["🔒 Privacy and security", "🔒 Privacidad y seguridad", "🔒 Privacidade e segurança"],
    "🚫 Personnes bloquées": ["🚫 Blocked people", "🚫 Personas bloqueadas", "🚫 Pessoas bloqueadas"],
    "💚 Espace Fondateur": ["💚 Founder area", "💚 Espacio del fundador", "💚 Área do fundador"],
    "❓ Aide": ["❓ Help", "❓ Ayuda", "❓ Ajuda"],
    "🚪 Se déconnecter": ["🚪 Log out", "🚪 Cerrar sesión", "🚪 Terminar sessão"],
    "🌍 Langue / Language": ["🌍 Language / Idioma", "🌍 Idioma / Language", "🌍 Idioma / Language"],
    "👤 Compte": ["👤 Account", "👤 Cuenta", "👤 Conta"],
  };
  const languageNames = { fr: "Français", en: "English", es: "Español", pt: "Português" };
  const originalText = new WeakMap();
  const originalAttrs = new WeakMap();
  let currentLanguage = "fr";
  let observer = null;

  function translate(value) {
    const entry = translations[value];
    if (!entry) return value;
    if (currentLanguage === "fr") return value;
    const index = currentLanguage === "en" ? 0 : currentLanguage === "es" ? 1 : 2;
    return entry[index] || value;
  }

  function translateTree(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const source = originalText.get(node);
      const trimmed = source.trim();
      if (!trimmed) continue;
      const leading = source.match(/^\s*/)[0];
      const trailing = source.match(/\s*$/)[0];
      const translated = translate(trimmed);
      const next = leading + translated + trailing;
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    const elements = root.nodeType === Node.ELEMENT_NODE ? [root, ...root.querySelectorAll("*")] : [...root.querySelectorAll("*")];
    for (const el of elements) {
      for (const attr of ["placeholder", "aria-label", "title"]) {
        if (!el.hasAttribute(attr)) continue;
        let stored = originalAttrs.get(el);
        if (!stored) { stored = {}; originalAttrs.set(el, stored); }
        if (!(attr in stored)) stored[attr] = el.getAttribute(attr);
        const next = translate(stored[attr]);
        if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
      }
    }
  }

  function setLanguage(language, persist) {
    currentLanguage = Object.prototype.hasOwnProperty.call(languageNames, language) ? language : "fr";
    document.documentElement.lang = currentLanguage;
    document.title = currentLanguage === "en" ? "SANKO — The world connects" :
      currentLanguage === "es" ? "SANKO — El mundo se conecta" :
      currentLanguage === "pt" ? "SANKO — O mundo conecta-se" : "SANKO — Le monde se connecte";
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, currentLanguage); } catch (_) {}
    }
    for (const select of document.querySelectorAll("#langueSanko, #langueSankoRapide")) { if (select.value !== currentLanguage) select.value = currentLanguage; }
    translateTree(document.body);
    const status = document.getElementById("etatLangue");
    if (status) status.textContent = currentLanguage === "fr" ? "Langue enregistrée." :
      currentLanguage === "en" ? "Language saved." :
      currentLanguage === "es" ? "Idioma guardado." : "Idioma guardado.";
  }

  function init() {
    let saved = "";
    try { saved = localStorage.getItem(STORAGE_KEY) || ""; } catch (_) {}
    const browserLanguage = (navigator.language || "fr").slice(0, 2).toLowerCase();
    const initial = saved || (languageNames[browserLanguage] ? browserLanguage : "fr");
    setLanguage(initial, false);
    document.querySelectorAll("#langueSanko, #langueSankoRapide").forEach(select => select.addEventListener("change", () => setLanguage(select.value, true)));
    if (observer) observer.disconnect();
    observer = new MutationObserver(records => {
      for (const record of records) {
        for (const added of record.addedNodes) {
          if (added.nodeType === Node.ELEMENT_NODE) translateTree(added);
          else if (added.nodeType === Node.TEXT_NODE && !originalText.has(added)) {
            originalText.set(added, added.nodeValue);
            const trimmed = added.nodeValue.trim();
            if (trimmed) {
              const leading = added.nodeValue.match(/^\s*/)[0];
              const trailing = added.nodeValue.match(/\s*$/)[0];
              added.nodeValue = leading + translate(trimmed) + trailing;
            }
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
  window.SankoI18n = { setLanguage, getLanguage: () => currentLanguage, supportedLanguages: Object.keys(languageNames) };
})();