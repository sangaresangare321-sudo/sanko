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
    "S'inscrire": ["Sign up","Registrarse","Registar-se"],
    "J'ai déjà un compte": ["I already have an account","Ya tengo una cuenta","Já tenho uma conta"],
    "+ Ajouter une story": ["+ Add a story","+ Añadir una historia","+ Adicionar uma história"],
    "Vidéos courtes ou longues : MP4 ou WEBM, jusqu’à 50 Mo.": ["Short or long videos: MP4 or WEBM, up to 50 MB.","Vídeos cortos o largos: MP4 o WEBM, hasta 50 MB.","Vídeos curtos ou longos: MP4 ou WEBM, até 50 MB."],
    "Un fil personnalisé selon tes centres d'intérêt et tes relations.": ["A feed tailored to your interests and connections.","Un feed personalizado según tus intereses y relaciones.","Um feed personalizado de acordo com os seus interesses e relações."],
    "🔍 Recherche": ["🔍 Search","🔍 Buscar","🔍 Pesquisar"],
    "Créer le groupe": ["Create group","Crear grupo","Criar grupo"],
    "🗑️ Tout effacer": ["🗑️ Clear all","🗑️ Borrar todo","🗑️ Limpar tudo"],
    "Choisis une personne pour discuter": ["Choose someone to chat with","Elige a alguien para conversar","Escolha alguém para conversar"],
    "🎬 Sanko Vidéos": ["🎬 Sanko Videos","🎬 Vídeos de Sanko","🎬 Vídeos Sanko"],
    "Regarde les vidéos publiées par la communauté, directement dans Sanko.": ["Watch videos shared by the community, right inside Sanko.","Mira los vídeos publicados por la comunidad, directamente en Sanko.","Veja os vídeos publicados pela comunidade, diretamente no Sanko."],
    "Amis seulement": ["Friends only","Solo amigos","Apenas amigos"],
    "Profil public": ["Public profile","Perfil público","Perfil público"],
    "Profil privé": ["Private profile","Perfil privado","Perfil privado"],
    "Changer la couverture": ["Change cover photo","Cambiar portada","Alterar capa"],
    "Télécharger mes données": ["Download my data","Descargar mis datos","Descarregar os meus dados"],
    "Enregistrer le profil": ["Save profile","Guardar perfil","Guardar perfil"],
    "Mes publications": ["My posts","Mis publicaciones","As minhas publicações"],
    "🔐 Sécurité et compte": ["🔐 Security and account","🔐 Seguridad y cuenta","🔐 Segurança e conta"],
    "🗑️ Supprimer mon compte": ["🗑️ Delete my account","🗑️ Eliminar mi cuenta","🗑️ Eliminar a minha conta"],
    "✅ Email et téléphone privés.": ["✅ Email and phone are private.","✅ El correo y el teléfono son privados.","✅ E-mail e telefone são privados."],
    "✅ Messages lisibles seulement par toi et ton interlocuteur.": ["✅ Messages are visible only to you and the recipient.","✅ Los mensajes solo son visibles para ti y tu interlocutor.","✅ As mensagens só são visíveis para si e para o destinatário."],
    "✅ Notifications visibles seulement par toi.": ["✅ Notifications are visible only to you.","✅ Las notificaciones solo son visibles para ti.","✅ As notificações só são visíveis para si."],
    "✅ Personne ne peut publier ou supprimer à ta place.": ["✅ No one can post or delete on your behalf.","✅ Nadie puede publicar ni eliminar en tu nombre.","✅ Ninguém pode publicar ou eliminar em seu nome."],
    "✅ Mot de passe chiffré. Ne le partage jamais.": ["✅ Password protected. Never share it.","✅ Contraseña protegida. Nunca la compartas.","✅ Palavra-passe protegida. Nunca a partilhe."],
    "Publier :": ["Post:","Publicar:","Publicar:"],
    "Accueil → écris un texte ou ajoute photo/vidéo → Publier.": ["Home → write text or add a photo/video → Post.","Inicio → escribe un texto o añade foto/vídeo → Publicar.","Início → escreva um texto ou adicione foto/vídeo → Publicar."],
    "Amis :": ["Friends:","Amigos:","Amigos:"],
    "Recherche → Suivre.": ["Search → Follow.","Buscar → Seguir.","Pesquisar → Seguir."],
    "Messages :": ["Messages:","Mensajes:","Mensagens:"],
    "icône 💬 → choisis une personne.": ["💬 icon → choose someone.","icono 💬 → elige a alguien.","ícone 💬 → escolha alguém."],
    "Story :": ["Story:","Historia:","Story:"],
    "Accueil → + Ajouter une story.": ["Home → + Add a story.","Inicio → + Añadir una historia.","Início → + Adicionar uma história."],
    "Bloquer :": ["Block:","Bloquear:","Bloquear:"],
    "Recherche → 🚫.": ["Search → 🚫.","Buscar → 🚫.","Pesquisar → 🚫."],
    "Signaler :": ["Report:","Denunciar:","Denunciar:"],
    "bouton 🚩 sur une publication.": ["🚩 button on a post.","botón 🚩 en una publicación.","botão 🚩 numa publicação."],
    "Suivi privé des revenus générés par SANKO.": ["Private tracking of revenue generated by SANKO.","Seguimiento privado de los ingresos generados por SANKO.","Acompanhamento privado das receitas geradas pelo SANKO."],
    "Solde disponible": ["Available balance","Saldo disponible","Saldo disponível"],
    "En attente": ["Pending","Pendiente","Pendente"],
    "Revenus cumulés": ["Total earnings","Ingresos acumulados","Receitas acumuladas"],
    "Chargement du portefeuille…": ["Loading wallet…","Cargando cartera…","A carregar carteira…"],
    "Actualiser le portefeuille": ["Refresh wallet","Actualizar cartera","Atualizar carteira"],
    "Historique des revenus": ["Earnings history","Historial de ingresos","Histórico de receitas"],
    "Aucune opération pour le moment.": ["No transactions yet.","Aún no hay operaciones.","Ainda não há operações."],
    "Demandes de retrait": ["Payout requests","Solicitudes de retiro","Pedidos de levantamento"],
    "Tu peux enregistrer une demande lorsque ton solde le permet. Elle sera réservée dans le portefeuille, mais le transfert réel attendra la connexion d'un prestataire de paiement.": ["You can submit a request when your balance allows it. The amount will be reserved in your wallet, but the actual transfer will wait until a payment provider is connected.","Puedes registrar una solicitud cuando tu saldo lo permita. El importe se reservará en tu cartera, pero la transferencia real esperará a que se conecte un proveedor de pagos.","Pode registar um pedido quando o saldo o permitir. O valor ficará reservado na carteira, mas a transferência real aguardará a ligação de um prestador de pagamentos."],
    "Méthode": ["Method","Método","Método"],
    "Mobile Money": ["Mobile Money","Dinero móvil","Mobile Money"],
    "Virement bancaire": ["Bank transfer","Transferencia bancaria","Transferência bancária"],
    "Montant en F CFA": ["Amount in CFA francs","Importe en francos CFA","Valor em francos CFA"],
    "Enregistrer une demande de retrait": ["Submit a payout request","Registrar solicitud de retiro","Registar pedido de levantamento"],
    "Aucune demande de retrait.": ["No payout requests.","No hay solicitudes de retiro.","Sem pedidos de levantamento."],
    "Comment les revenus seront comptabilisés": ["How earnings will be recorded","Cómo se contabilizarán los ingresos","Como as receitas serão contabilizadas"],
    "Les crédits seront ajoutés uniquement après vérification côté serveur des paiements réels. Aucun montant ne sera inventé ou crédité depuis le navigateur.": ["Credits will be added only after server-side verification of real payments. No amount will be invented or credited from the browser.","Los créditos se añadirán solo después de verificar los pagos reales en el servidor. No se inventarán importes ni se acreditarán desde el navegador.","Os créditos só serão adicionados após a verificação dos pagamentos reais no servidor. Nenhum valor será inventado ou creditado pelo navegador."],
    "Toutes les sources de revenus prévues": ["All planned revenue sources","Todas las fuentes de ingresos previstas","Todas as fontes de receita previstas"],
    "Les idées ci-dessous sont enregistrées dans le système. Elles ne sont pas encore actives tant que le paiement, les règles et les contrôles ne sont pas opérationnels.": ["The items below are recorded in the system. They are not active until payments, rules and controls are operational.","Las opciones siguientes están registradas en el sistema. No están activas hasta que los pagos, las reglas y los controles estén operativos.","As opções abaixo estão registadas no sistema. Ainda não estão ativas enquanto os pagamentos, regras e controlos não estiverem operacionais."],
    "Chargement des sources…": ["Loading sources…","Cargando fuentes…","A carregar fontes…"],
    "🔴 Sanko Live": ["🔴 Sanko Live","🔴 Sanko Live","🔴 Sanko Live"],
    "Lance un direct ou regarde celui de la communauté.": ["Go live or watch a community broadcast.","Inicia un directo o mira el de la comunidad.","Inicie uma transmissão em direto ou veja a da comunidade."],
    "🔴 Démarrer mon direct": ["🔴 Start my live","🔴 Iniciar mi directo","🔴 Iniciar a minha transmissão"],
    "Actualiser": ["Refresh","Actualizar","Atualizar"],
    "Direct": ["Live","Directo","Em direto"],
    "Terminer mon direct": ["End my live","Finalizar mi directo","Terminar a minha transmissão"],
    "Quitter": ["Leave","Salir","Sair"],
    "Accueil": ["Home","Inicio","Início"],
    "Rechercher": ["Search","Buscar","Pesquisar"],
    "Vidéos": ["Videos","Vídeos","Vídeos"],
    "Live": ["Live","Directo","Em direto"],
    "Amis": ["Friends","Amigos","Amigos"],
    "Alertes": ["Alerts","Alertas","Alertas"],
    "Conditions et règles de la communauté": ["Terms and community guidelines", "Términos y normas de la comunidad", "Termos e regras da comunidade"],
    "Avant de continuer et de publier du contenu sur SANKO, lis et accepte les règles actuelles.": ["Before continuing and posting on SANKO, read and accept the current rules.", "Antes de continuar y publicar en SANKO, lee y acepta las normas actuales.", "Antes de continuar e publicar no SANKO, leia e aceite as regras atuais."],
    "Lire les Conditions d'utilisation": ["Read the Terms of Use", "Leer los Términos de uso", "Ler os Termos de utilização"],
    "Accepter et continuer": ["Accept and continue", "Aceptar y continuar", "Aceitar e continuar"],
    "Coche la case pour accepter les Conditions et continuer.": ["Tick the box to accept the Terms and continue.", "Marca la casilla para aceptar los términos y continuar.", "Assinale a caixa para aceitar os termos e continuar."],
    "Normes de sécurité des enfants": ["Child Safety Standards", "Normas de seguridad infantil", "Normas de segurança infantil"],
    "Sécurité des enfants": ["Child safety", "Seguridad infantil", "Segurança infantil"],
    "✨ SANKO AI": ["✨ SANKO AI", "✨ SANKO AI", "✨ SANKO AI"],
    "SANKO AI — Assistant": ["SANKO AI — Assistant", "SANKO AI — Asistente", "SANKO AI — Assistente"],
    "Ton assistant local : aide guidée et réponses issues de la FAQ SANKO. Il ne s'agit pas d'une IA générative.": ["Your local assistant: guided help and answers from SANKO's FAQ. It is not a generative AI.", "Tu asistente local: ayuda guiada y respuestas de las preguntas frecuentes de SANKO. No es una IA generativa.", "O teu assistente local: ajuda guiada e respostas das perguntas frequentes da SANKO. Não é uma IA generativa."],
    "Langues prises en charge : français, English, español et português.": ["Supported languages: French, English, Spanish and Portuguese.", "Idiomas disponibles: francés, inglés, español y portugués.", "Idiomas disponíveis: francês, inglês, espanhol e português."],
    "Créer une publication": ["Create a post", "Crear una publicación", "Criar uma publicação"],
    "Sécuriser mon compte": ["Secure my account", "Proteger mi cuenta", "Proteger a minha conta"],
    "Signaler un contenu": ["Report content", "Denunciar contenido", "Denunciar conteúdo"],
    "Utiliser les messages": ["Use messages", "Usar mensajes", "Usar mensagens"],
    "Pose une question": ["Ask a question", "Haz una pregunta", "Faz uma pergunta"],
    "Rechercher une réponse": ["Find an answer", "Buscar una respuesta", "Procurar uma resposta"],
    "🔊 Écouter la réponse": ["🔊 Listen to the answer", "🔊 Escuchar la respuesta", "🔊 Ouvir a resposta"],
    "⏹ Arrêter la voix": ["⏹ Stop voice", "⏹ Detener la voz", "⏹ Parar a voz"],
    "Écouter la réponse de SANKO AI": ["Listen to the SANKO AI answer", "Escuchar la respuesta de SANKO AI", "Ouvir a resposta da SANKO AI"],
    "Arrêter la lecture vocale": ["Stop voice playback", "Detener la lectura de voz", "Parar a leitura de voz"],
    "La lecture vocale utilise les voix disponibles sur ton appareil. Appuie sur « Écouter » pour entendre la réponse.": ["Voice playback uses voices available on your device. Tap “Listen” to hear the answer.", "La lectura de voz usa las voces disponibles en tu dispositivo. Pulsa «Escuchar» para oír la respuesta.", "A leitura de voz utiliza as vozes disponíveis no teu dispositivo. Toca em «Ouvir» para escutar a resposta."],
    "Tes questions sont traitées dans ton navigateur et ne sont pas envoyées à un service d'IA externe. La lecture vocale utilise la synthèse vocale du navigateur ou de l'appareil, sans envoyer le texte à un service SANKO.": ["Your questions are processed in your browser and are not sent to an external AI service. Voice playback uses your browser or device's speech synthesis; the text is not sent to SANKO servers.", "Tus preguntas se procesan en tu navegador y no se envían a un servicio externo de IA. La lectura de voz usa la síntesis de voz del navegador o del dispositivo; el texto no se envía a los servidores de SANKO.", "As tuas perguntas são processadas no navegador e não são enviadas para um serviço externo de IA. A leitura de voz utiliza a síntese de voz do navegador ou do dispositivo; o texto não é enviado para os servidores da SANKO."],
    "Ton assistant local : aide guidée et réponses issues de la FAQ SANKO. Il ne s'agit pas d'une IA générative.": ["Your local assistant: guided help and answers from SANKO's FAQ. It is not a generative AI.", "Tu asistente local: ayuda guiada y respuestas de las preguntas frecuentes de SANKO. No es una IA generativa.", "O teu assistente local: ajuda guiada e respostas das perguntas frequentes da SANKO. Não é uma IA generativa."],
    "Pose une question": ["Ask a question", "Haz una pregunta", "Faz uma pergunta"],
    "Ex. : comment publier une photo ?": ["E.g. how do I publish a photo?", "Ej.: ¿cómo publico una foto?", "Ex.: como faço uma publicação com foto?"],
    "Rechercher une réponse": ["Search for an answer", "Buscar una respuesta", "Procurar uma resposta"],
    "Bonjour ! Choisis une suggestion ou écris une question sur l'utilisation de SANKO.": ["Hello! Choose a suggestion or type a question about using SANKO.", "¡Hola! Elige una sugerencia o escribe una pregunta sobre cómo usar SANKO.", "Olá! Escolhe uma sugestão ou escreve uma pergunta sobre como utilizar a SANKO."],
    "La lecture vocale utilise les voix disponibles sur ton appareil. Appuie sur « Écouter » pour entendre la réponse.": ["Voice playback uses voices available on your device. Tap “Listen” to hear the answer.", "La lectura de voz utiliza las voces disponibles en tu dispositivo. Pulsa «Escuchar» para oír la respuesta.", "A leitura de voz utiliza as vozes disponíveis no teu dispositivo. Toca em «Ouvir» para escutar a resposta."],
    "Enregistrement...": ["Saving...", "Guardando...", "A guardar..."],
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