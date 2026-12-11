export type Locale = "es" | "en";
export type Country =
  | "CO"
  | "MX"
  | "AR"
  | "CL"
  | "PE"
  | "EC"
  | "VE"
  | "BO"
  | "PY"
  | "UY"
  | "CR"
  | "PA"
  | "GT"
  | "HN"
  | "SV"
  | "NI"
  | "DO"
  | "PR"
  | "ES"
  | "US"
  | "CA"
  | "UK"
  | "BZ"
  | "DE"
  | "AE"
  | "AU";

const STORAGE_KEY = "app_locale_country";
export const localeEventName = "app-locale-change";

export interface LocaleUserScope {
  userId?: string | number | null;
  username?: string | null;
}

const translations = {
  es: {
    searchMovies: "Buscar películas, género o año",
    guestContinue: "Ingresa como invitado",
    guestSignUp: "Regístrate",
    guestSignIn: "Inicia sesión",
    guestSeeMore: "Para ver más regístrate",
    guestRate: "Para calificar regístrate",
    guestSeeMorePrefix: "Para ver más",
    guestRatePrefix: "Para calificar",
    guestListPrefix: "Para listar",
    guestRecommendPrefix: "Para Recomendar,",
    guestExpandPrefix: "Para ver ampliado",
    guestSignupPrefix: "",
    guestProfilePrefix: "Para ver tu perfil",
    guestExploreProfilePrefix: "Para explorar tu perfil",
    guestProfileLoginPrefix: "Para ver tu perfil,",
    guestExploreProfileLoginPrefix: "Para explorar tu perfil,",
    guestNotificationsPrefix: "Para recibir notificaciones",
    guestAvailabilityPrefix: "Para ver disponibilidad en tu país,",
    chooseGenres: "*Escoge hasta 3 géneros",
    weeklyRecs: "Recomendaciones de la semana",
    yourWatchlist: "Tu Cartelera",
    following: "Seguidos",
    myRating: "Mi Calif.",
    ratingPopoverTitle: "Calificar Producción",
    ratingPopoverLabel: "Tu calificación",
    noPoster: "Sin poster",
    notificationsTitle: "NOTIFICACIONES",
    notificationsEmpty: "No tienes notificaciones pendientes.",
    notificationsMarkAllRead: "Marcar todo como leído",
    notificationsGoToPrivateInbox: "Ir a Buzón Privado",
    notificationsGoToMyActivity: "Ir a Mi actividad",
    notificationsGoToPending: "Ir a Pendientes",
    notificationReplyPlaceholder: "Responder a {username}…",
    notificationReplyButton: "Responder",
    notificationReplySending: "Enviando…",
    notificationReplySent: "Respuesta enviada",
    notificationReplyError: "No se pudo enviar la respuesta.",
    trailerWatch: "Ver trailer",
    trailerTitle: "Trailer",
    trailerLoading: "Cargando trailer...",
    trailerUnavailable: "Trailer no disponible",
    trailerError: "No se pudo cargar el trailer",
    trailerWatchOnYoutube: "Ver en YouTube",
    trailerOpensOnYoutube: "Este trailer se abre en YouTube",
    trailerExternalOnly: "Este trailer solo está disponible en YouTube",
    trailerClose: "Cerrar",

    movieDetailTitle: "Detalle de película",
    movieDetailSeriesTitle: "Detalle de la serie",
    movieDetailDirector: "Director",
    movieDetailCast: "Casting",
    movieDetailMovie: "Película",
    movieDetailSeries: "Serie",
    movieDetailUnknown: "Desconocido",
    movieDetailNoGenre: "Sin género",
    movieDetailRatingCountSingular: "calificación en RecCool",
    movieDetailRatingCountPlural: "calificaciones en RecCool",
    movieDetailRatingExplanation: "La calificación general utiliza inicialmente la calificación de referencia de TMDB. A medida que los usuarios califican esta producción en RecCool, sus valoraciones adquieren progresivamente mayor peso. Al alcanzar 100 calificaciones en RecCool, la calificación general corresponde exclusivamente al promedio de la comunidad de RecCool.",
    movieDetailCommentTitle: "Comentar película",
    movieDetailSeriesCommentTitle: "Comentar serie",
    movieDetailVideoCommentTitle: "Video reacción",
    movieDetailVideoCountSingular: "video",
    movieDetailVideoCountPlural: "videos",
    movieDetailTrailerCompanionEmpty: "Agrega tu opinión para interactuar sobre esta producción",
    movieDetailVideoRecord: "Grabar",
    movieDetailVideoUpload: "Cargar video",
    movieDetailVideoCancel: "Cancelar",
    movieDetailVideoStop: "Detener",
    movieDetailVideoRetake: "Repetir",
    movieDetailVideoSend: "Enviar",
    movieDetailVideoRecording: "Grabando",
    movieDetailVideoRotatePortrait: "Gira tu teléfono a posición vertical para continuar grabando.",
    movieDetailVideoUploading: "Cargando",
    movieDetailVideoRequestingPermission: "Solicitando permisos…",
    movieDetailVideoPermissionDenied: "Permiso denegado",
    movieDetailVideoCameraUnavailable: "Cámara no disponible",
    movieDetailVideoMicrophoneUnavailable: "Micrófono no disponible",
    movieDetailVideoUnsupportedBrowser: "Navegador no compatible",
    movieDetailVideoInsecureContext: "Se necesita HTTPS para grabar video",
    movieDetailVideoCameraBusy: "Cámara ocupada",
    movieDetailVideoUnknownError: "Error desconocido",
    movieDetailVideoTooLong: "Video demasiado largo",
    movieDetailVideoTooLarge: "Video demasiado grande",
    movieDetailVideoUnsupportedFormat: "Formato no compatible",
    movieDetailVideoEmpty: "No hay video comentarios todavía.",
    movieDetailVideoLoadingVideos: "Cargando videos…",
    movieDetailVideoLoadError: "No se pudieron cargar los videos.",
    movieDetailVideoReactionError: "No se pudo actualizar tu reacción.",
    movieDetailVideoRetry: "Reintentar",
    movieDetailVideoDelete: "Eliminar video",
    movieDetailVideoPlay: "Reproducir",
    movieDetailVideoPause: "Pausar",
    movieDetailVideoSoundOn: "Activar sonido",
    movieDetailVideoMute: "Silenciar",
    movieDetailVideoRestart: "Reiniciar",
    movieDetailVideoFullScreen: "Pantalla completa",
    movieDetailVideoExpand: "Ampliar video",
    movieDetailVideoCloseExpanded: "Cerrar",
    movieDetailVideoExpandedFeed: "Videos ampliados",
    movieDetailVideoDeleteConfirm: "¿Quieres eliminar este video?",
    movieDetailVideoDeleteAction: "Eliminar",
    movieDetailVideoDeleteError: "No se pudo eliminar el video.",
    movieDetailVideoAuthError: "Debes iniciar sesión para enviar el video",
    movieDetailVideoNetworkError: "No se pudo enviar el video",
    movieDetailVideoServerError: "Error del servidor",
    movieDetailVideoPermissionInfo: "QNext requiere permisos para que puedas grabar tus videos.",
    movieDetailVideoContinue: "Continuar",
    movieDetailVideoCameraOpenError: "No se pudo abrir la cámara.",
    movieDetailVideoPreviewPlaybackError: "No se pudo reproducir la previsualización.",
    movieDetailVideoSelectedReadError: "No se pudo leer el video seleccionado.",
    movieDetailVideoLongerThan20Seconds: "El video supera los 20 segundos.",
    movieDetailVideoFileTooLarge50Mb: "El video supera los 50 MB.",
    movieDetailVideoCameraAccessError: "No se pudo acceder a la cámara y al micrófono.",
    movieDetailVideoRecorderStartError: "No se pudo iniciar la grabación.",
    movieDetailVideoCameraPreviewError: "No se pudo mostrar la cámara.",
    movieDetailVideoPreparingCamera: "Preparando cámara…",
    movieDetailVideoReadingSelectedFile: "Leyendo video…",
    movieDetailVideoRecordedCreateError: "No se pudo generar el video grabado. Inténtalo de nuevo.",
    movieDetailVideoPreparingPreview: "Preparando previsualización…",
    movieDetailVideoPreviewTimeout: "No fue posible preparar la previsualización del video.",
    movieDetailCommentPlaceholder: "Comparte tu publicación sobre esta película... Usa @ para mencionar a un amigo",
    movieDetailSeriesCommentPlaceholder: "Comparte tu publicación sobre esta serie... Usa @ para mencionar a un amigo",
    movieDetailMentionHelp: "Si eliges una mención del listado, se enviará como recomendación privada.",
    movieDetailValidMention: "Mención válida seleccionada",
    movieDetailNoFriendMatches: "No hay coincidencias de amigos.",
    movieDetailPost: "Publicar",
    movieDetailSending: "Enviando...",
    movieDetailPublicComments: "Comentarios públicos",
    movieDetailPublicCommentCountSingular: "comentario",
    movieDetailPublicCommentCountPlural: "comentarios",
    movieDetailNoPublicComments: "Todavía no hay comentarios públicos para esta película.",
    movieDetailPublicBadge: "Público",
    movieDetailDirectedBadge: "Dirigido",
    movieDetailDirectedComments: "Comentarios dirigidos",
    movieDetailSearchUser: "Buscar usuario",
    movieDetailHasComments: "Con comentarios",
    movieDetailHasConversation: "Con conversación",
    movieDetailNoComments: "Sin comentarios",
    movieDetailAll: "Todos",
    movieDetailNoDirectedComments: "No hay comentarios dirigidos para esta película.",
    movieDetailNoDirectedCommentsWithUser: "No hay comentarios dirigidos con este usuario.",
    movieDetailNoConversationMessages: "No hay mensajes en esta conversación.",
    movieDetailDirectReplyPlaceholder: "Escribe un mensaje...",
    movieDetailReceived: "Recibido",
    movieDetailSent: "Enviado",
    movieDetailHide: "Ocultar",
    movieDetailShow: "Mostrar",
    movieDetailLoading: "Cargando...",
    movieDetailLoadingMovie: "Cargando película...",
    movieDetailLoadingComments: "Cargando comentarios...",
    movieDetailLoadingMoreComments: "Cargando más comentarios...",
    movieDetailLoadingPreviousMessages: "Cargando mensajes anteriores...",
    movieDetailLoadingFullHistory: "Cargando historial completo...",
    movieDetailMovieLoadError: "No pudimos cargar la película.",
    movieDetailMovieParseError: "No pudimos cargar la película.",
    movieDetailPublicCommentsLoadError: "No pudimos cargar los comentarios públicos.",
    movieDetailDirectedCommentsLoadError: "No pudimos cargar los comentarios dirigidos.",
    movieDetailReactionError: "No pudimos registrar tu reacción en este momento.",
    movieDetailCommentPostError: "No pudimos publicar tu comentario.",
    movieDetailNoDate: "Sin fecha",
    movieDetailLike: "Me gusta",
    movieDetailDislike: "No me gusta",
    movieDetailYouLiked: "Te gustó",
    movieDetailYouDisliked: "No te gustó",
    movieDetailMyProfileAvatarLabel: "Ir a mi perfil",
    profileFeedUser: "Usuario",
    profileFeedPersonalDataAvatarLink: "Ir a datos personales",
    profileFeedAge: "{age} Años",
    profileFeedFavoriteMovies: "Mis Producciones Favoritas",
    profileFeedSearchAndFollowFriends: "Buscar y Seguir Amigos",
    profileFeedSearchFavoriteMoviePlaceholder: "Buscar película favorita {slot} por título, año, género, director o cast",
    profileFeedTypeAtLeast3Characters: "Escribe al menos 3 caracteres.",
    profileFeedNoResults: "Sin resultados.",
    profileFeedLoading: "Cargando...",
    profileFeedLoadingList: "Cargando lista…",
    profileFeedNoMovies: "Sin películas",
    profileFeedNoItems: "Sin elementos",
    profileFeedFollowing: "Seguidos",
    profileFeedFollowingAndFriends: "Seguidos/Amigos",
    profileFeedFollowedByOne: "Tiene 1 seguidor",
    profileFeedFollowedByMany: "Tiene {count} seguidores",
    profileFeedFollowedByYouOne: "Te sigue 1 usuario",
    profileFeedFollowedByYouMany: "Te siguen {count} usuarios",
    profileFeedNoFollowers: "Sin seguidores",
    profileFeedFriends: "Amigos",
    profileFeedPending: "Pendientes",
    profileFeedNoPendingRequests: "No tienes solicitudes pendientes",
    profileFeedRequestSent: "Solicitud enviada",
    profileFeedRequestReceived: "Solicitud recibida",
    profileFeedRequestAccepted: "Solicitud aceptada",
    profileFeedRequestRejected: "Solicitud rechazada",
    profileFeedMyActivity: "Mi actividad",
    profileFeedPrivateInbox: "Buzón Privado",
    profileFeedMyRatings: "Mis calificadas",
    profileFeedSearchUser: "Buscar usuario",
    profileFeedReceived: "Recibido",
    profileFeedSent: "Enviado",
    profileFeedReceivedFrom: "Recibido de",
    profileFeedSentTo: "Enviado a",
    profileFeedNoMessages: "Sin mensajes",
    profileFeedHide: "Ocultar",
    profileFeedShow: "Mostrar",
    profileFeedViewMore: "Ver más",
    profileFeedViewLess: "Ver menos",
    profileFeedMyList: "Mi Lista",
    profileFeedMyRecommendations: "Mis Recomendadas",
    profileFeedRecommendations: "Recomendadas",
    profileFeedActions: "Acciones",
    profileFeedRecordings: "Reacciones",
    profileFeedNoRecordings: "Aún no hay recados de tus seguidos.",
    profileFeedFollowingActivityTitle: "Actividad de Seguidos",
    profileFeedQuickNavigation: "Navegación rápida del perfil",
    emptyFollowingTitle: "Aún no sigues a ningún usuario.",
    emptyFollowingDescription: "Busca y guarda aquí perfiles públicos de usuarios con gustos similares a los tuyos. Podrás consultar sus recomendaciones, comentarios públicos, calificaciones y reacciones, y descubrir producciones que probablemente te encantarán.",
    emptyFriendsTitle: "Aún no tienes amigos agregados.",
    emptyFriendsDescription: "Agrega amigos aquí. Aunque no los sigas, podrás consultar su actividad visitando su perfil. También puedes enviarles mensajes directos mencionándolos con @usuario dentro de la película o serie que quieras comentar.",
    emptyMyActivityTitle: "Aún no tienes actividad registrada.",
    emptyMyActivityDescription: "Recuerda tus interacciones anteriores: tus comentarios públicos sobre películas o series y tus reacciones a comentarios de otros usuarios.",
    emptyInboxTitle: "¿Aún sin mensajes?",
    emptyInboxDescription: "Consulta aquí tus mensajes directos enviados y recibidos, junto con la película o serie en la que se originaron.",
    emptyRatingsTitle: "Aún no tienes producciones calificadas.",
    emptyRatingsDescription: "Aquí podrás recordar qué calificaciones has dado a películas o series y volver a cada producción para actualizar tu calificación cuando quieras.",
    emptyMyListTitle: "Sin producciones por ver.",
    emptyMyListDescription: "Agrega las películas o series que tengas pendientes. Solo tú puedes ver esta lista. Haz clic en la etiqueta 🏷️ para guardarla y no olvidarla. Cuando ya la hayas visto, elimínala de la lista, a menos que quieras repetirla 😉.",
    emptyMyRecommendationsTitle: "Sin producciones por recomendar.",
    emptyMyRecommendationsDescription: "Agrega a esta lista películas o series que te hayan encantado dando clic al ticket 🎟️. Las personas que te siguen y tus amigos podrán ver por qué las recomiendas.",
    emptyFollowingRecommendationsDescription: "Cuando las personas que sigues —solo las que sigues— recomienden películas o series, no te preocupes: aquí te enterarás.",
    emptyFollowingActionsDescription: "Cuando las personas que sigues —solo las que sigues— tengan interacciones públicas, también podrás verlas aquí.",
    profileFeedRated: "calificó",
    profileFeedCommented: "Comentó",
    profileFeedType: "Tipo:",
    profileFeedGenre: "Género:",
    profileFeedDirector: "Director:",
    profileFeedCast: "Casting:",
    profileFeedGeneral: "General",
    profileFeedMyRatingUpper: "MI CALIF.",
    profileFeedOneRating: "1 calif.",
    profileFeedManyRatings: "{count} calif.",
    profileFeedMovieTypeMovie: "movie",
    profileFeedMovieTypeSeries: "series",
    profileFeedRecent: "Reciente",
    profileFeedNow: "Ahora",
    profileFeedUnknownTitle: "Título desconocido",
    profileFeedNoPoster: "Sin poster",
    profileFeedRetry: "Reintentar",
    profileFeedLoadMore: "Cargar más resultados",
    profileFeedLoadingMoreUsers: "Cargando más usuarios…",
    profileFeedLoadingMoreActivity: "Cargando más actividad...",
    profileFeedLoadingMoreMessages: "Cargando más mensajes...",
    profileFeedLoadingMore: "Cargando más...",
    profileFeedNoUsersFound: "No encontramos usuarios",
    profileFeedSearchingUsers: "Buscando usuarios…",
    profileFeedYouRatedMovie: "Calificaste con {rating} esta película",
    profileFeedRatedMovie: "Calificó con {rating} esta película",
    profileFeedYouLikedCommentFrom: "Te gustó el comentario de {username}",
    profileFeedYouDislikedCommentFrom: "No te gustó el comentario de {username}",
    profileFeedUserLikedYourComment: "A {username} le gustó tu comentario",
    profileFeedUserDislikedYourComment: "A {username} no le gustó tu comentario",
    visitedProfileBackToMyProfile: "← Volver a mi perfil",
    visitedProfileUser: "USUARIO",
    visitedProfileAge: "{age} Años",
    visitedProfileFavoriteMovies: "Favoritas de {name}",
    visitedProfileFollowing: "Siguiendo",
    visitedProfileFollow: "Seguir",
    visitedProfileFriends: "Amigos",
    visitedProfileFriendRequest: "Solicitud de amistad",
    visitedProfileFriendRequestReceived: "Solicitud recibida",
    visitedProfileSent: "Enviada",
    visitedProfileActivity: "Actividad de {name}",
    visitedProfileRecommendations: "Recomendaciones",
    visitedProfileVideoReactions: "Video reacciones",
    visitedProfileNoVideoReactions: "Este usuario aún no ha compartido video reacciones.",
    visitedProfileVideoReactionsError: "No se pudieron cargar las video reacciones de este usuario.",
    visitedProfilePreviousVideoReaction: "Video reacción anterior",
    visitedProfileNextVideoReaction: "Siguiente video reacción",
    visitedProfilePublicComments: "Comentarios públicos",
    visitedProfileRatings: "Calificaciones",
    visitedProfileLikesDislikes: "Me gusta/No me gusta",
    visitedProfileNoRecommendations: "Este usuario aún no ha compartido recomendaciones.",
    visitedProfileNoPublicComments: "Este usuario aún no ha compartido comentarios públicos.",
    visitedProfileNoRatings: "Este usuario aún no tiene calificaciones.",
    visitedProfileNoSocialActivity: "Este usuario aún no tiene actividad social visible.",
    profileFeedSelectFavoriteProduction: "Selecciona una película para este espacio.",
    favoriteProductionComingSoon: "Próximamente",
    visitedProfileMovieTypeMovie: "Película",
    visitedProfileMovieTypeSeries: "Serie",
    profileFeedMyListRemoveAria: "Quitar {title} de Mi Lista",
    profileFeedMyRecommendationsRemoveAria: "Quitar {title} de Mis recomendadas",
    personalData: "Datos Personales",
    personalDataSubtitle: "Gestiona aquí tu información principal de perfil.",
    personalDataBasicInfo: "Información básica",
    personalDataFirstName: "Nombre",
    personalDataLastName: "Apellido",
    personalDataEmail: "Email",
    personalDataPersonalInfo: "Información personal",
    personalDataBirthDate: "Fecha de nacimiento",
    personalDataAge: "Edad",
    personalDataVisible: "Visible",
    personalDataVisibilityRejected: "No se permite el cambio de visibilidad solicitado. Volvimos a comprobar los valores guardados.",
    personalDataVisibilityError: "No se pudo confirmar un cambio de visibilidad. Es posible que otros cambios se hayan guardado.",
    personalDataRequiredBirthDate: "La fecha de nacimiento es obligatoria.",
    personalDataLockedBirthDate: "La fecha de nacimiento ya fue confirmada y no puede modificarse.",
    personalDataGenderIdentity: "Identidad de género",
    personalDataPhotoAvatar: "Foto/Avatar",
    personalDataUploadPhoto: "Subir o cambiar foto",
    personalDataChooseFile: "Elegir archivo",
    personalDataNoFileSelected: "Sin archivo seleccionado",
    personalDataSelectedFile: "Archivo seleccionado",
    personalDataSaveChanges: "Guardar cambios",
    personalDataYes: "Sí",
    personalDataNo: "No",
    personalDataSelectOption: "Selecciona una opción",
    personalDataGenderMan: "Hombre",
    personalDataGenderWoman: "Mujer",
    personalDataGenderNonBinary: "No binario",
    personalDataGenderPreferNotToSay: "Prefiero no decirlo",
    policies: "Políticas y Términos",
    contactTitle: "Contáctenos",
    contactDescription: "RecCool es una red social para descubrir, calificar y compartir películas y series, conectar con otros usuarios y encontrar nuevas producciones a partir de recomendaciones y experiencias de la comunidad. Este espacio también está disponible para que puedas ponerte en contacto con nosotros y compartir de manera respetuosa tus consultas, comentarios, peticiones y sugerencias, las cuales serán recibidas y analizadas por nuestro equipo.",
    contactSupportIntro: "¿Necesitas ayuda? Puedes escribirnos a",
    contactSupportForm: ". Si has iniciado sesión, también puedes utilizar el siguiente formulario para enviarnos tus consultas, comentarios o sugerencias.",
    contactCategory: "Categoría",
    contactCategoryPlaceholder: "Selecciona una categoría",
    contactTechnical: "Servicio técnico",
    contactCommercial: "Comercial",
    contactRequestsSuggestions: "Peticiones y sugerencias",
    contactSubject: "Asunto",
    contactMessage: "Mensaje",
    contactSend: "Enviar",
    contactSending: "Enviando...",
    contactSuccess: "Tu mensaje fue enviado correctamente.",
    contactError: "No fue posible enviar tu mensaje en este momento. Inténtalo nuevamente más tarde.",
    contactCategoryRequired: "Selecciona una categoría.",
    contactSubjectRequired: "Ingresa un asunto.",
    contactMessageRequired: "Ingresa un mensaje.",
    privacySecurity: "Privacidad y Seguridad",
    privacySecurityConditionsTitle: "CONDICIONES DE PRIVACIDAD",
    privacySecurityConditionDefaultPublic: "Los perfiles de adultos se crean como públicos por defecto, pero puedes cambiar esta configuración cuando quieras. Los perfiles de menores de 18 años son privados.",
    privacySecurityConditionPublicProfiles: "Los perfiles públicos pueden recibir seguidores, seguir perfiles públicos y también tener amistades.",
    privacySecurityConditionPrivateProfiles: "Los perfiles privados no pueden ser seguidos, pero sí pueden seguir perfiles públicos y mantener amistades.",
    privacySecurityConditionPrivateChange: "Si cambias tu perfil a privado, perderás tus seguidores actuales, pero conservarás los perfiles que ya sigues.",
    privacySecurityConditionPublicComments: "Tus comentarios públicos seguirán siendo visibles aunque tu perfil sea privado.",
    privacySecurityConditionRestrictedUser: "Si restringes a un usuario, esa persona no podrá acceder a tu perfil ni al contenido que el backend le oculte por restricción.",
    privacySecurityConditionFriendRequests: "El perfil público que restrinja solicitudes de amistad conservará sus seguidores y seguidos, pero perderá todas sus amistades actuales. Si vuelve a permitir solicitudes, esas amistades no se recuperarán automáticamente.",
    privacySecurityProfileType: "Tipo de perfil",
    privacySecurityMinorPrivacy: "Podrás cambiar estas opciones al cumplir 18 años.",
    privacySecurityAgeUnavailable: "No pudimos confirmar tu edad o tus opciones de privacidad.",
    privacySecurityRetry: "Volver a comprobar",
    privacySecurityValidationRejected: "No se permite el cambio solicitado. Revisa tus opciones de privacidad.",
    privacySecurityPublic: "Público",
    privacySecurityPrivate: "Privado",
    privacySecurityPublicDescription: "Puede recibir seguidores y mantener amistades.",
    privacySecurityPrivateDescription: "No puede ser seguido, pero sí mantener amistades.",
    privacySecurityRestrictFriendRequests: "Restringir solicitudes de amistad",
    privacySecurityRestrictFriendRequestsDescription: "Controla si otros usuarios pueden enviarte solicitudes de amistad.",
    privacySecurityConfirmFriendRequestsRestrictionDescription: "Al restringir las solicitudes de amistad, se eliminarán todas tus amistades actuales. Podrás volver a permitir solicitudes más adelante, pero las amistades eliminadas no se recuperarán automáticamente; tendrás que agregarlas nuevamente una por una.",
    privacySecurityYes: "Sí",
    privacySecurityNo: "No",
    privacySecurityConfirmPrivateTitle: "Confirmar cambio a perfil privado",
    privacySecurityConfirmPrivateDescription: "Al cambiar tu perfil a privado, tus seguidores actuales serán eliminados. Seguirás conservando los perfiles que ya sigues y podrás seguir interactuando públicamente en películas. Tus amistades no se verán afectadas. ¿Deseas continuar?",
    privacySecurityCancel: "Cancelar",
    privacySecurityAccept: "Aceptar",
    privacySecurityConfirmChange: "Confirmar cambio",
    privacySecurityRestrictUsers: "Restringir usuarios",
    privacySecuritySearchUserPlaceholder: "Buscar usuario por nombre",
    privacySecuritySearch: "Buscar",
    privacySecuritySearching: "Buscando...",
    privacySecurityResults: "RESULTADOS",
    privacySecurityAdd: "Agregar",
    privacySecurityNoResults: "Sin resultados",
    privacySecurityRestrictedUsers: "USUARIOS RESTRINGIDOS",
    privacySecurityNoRestrictedUsers: "No tienes usuarios restringidos actualmente.",
    privacySecurityRemoveRestriction: "Quitar restricción",
    privacySecurityLoading: "Cargando...",
    privacySecuritySavingChanges: "Guardando cambios...",
    privacySecuritySearchingUsers: "Buscando usuarios...",
    privacySecurityLoadingRestrictedUsers: "Cargando usuarios restringidos...",
    privacySecurityPrivacySettingsLoadError: "No se pudo cargar tu configuración de privacidad.",
    privacySecurityRestrictedUsersLoadError: "No se pudo cargar la lista de usuarios restringidos.",
    privacySecurityPrivacyUpdated: "Configuración de privacidad actualizada correctamente.",
    privacySecurityProfileTypeUpdateError: "No se pudo actualizar el tipo de perfil. Inténtalo de nuevo.",
    privacySecurityFriendRequestsUpdateError: "No se pudo actualizar la restricción de solicitudes. Inténtalo de nuevo.",
    privacySecuritySearchError: "No se pudo completar la búsqueda de usuarios.",
    privacySecurityAlreadyRestricted: "Ese usuario ya está restringido.",
    privacySecurityUserRestricted: "{username} fue restringido correctamente.",
    privacySecurityRestrictUserError: "No se pudo restringir ese usuario.",
    privacySecurityRestrictionRemoved: "Se quitó la restricción de {username}.",
    privacySecurityRemoveRestrictionError: "No se pudo quitar la restricción en este momento.",
    logout: "Cerrar Sesión",
  },
  en: {
    guestContinue: "Continue as guest",
    guestSignUp: "Sign up",
    guestSignIn: "Sign in",
    guestSeeMore: "Sign up to see more",
    guestRate: "Sign up to rate",
    guestSeeMorePrefix: "To see more,",
    guestRatePrefix: "To rate,",
    guestListPrefix: "To add to your list,",
    guestRecommendPrefix: "To Recommend,",
    guestExpandPrefix: "To view enlarged,",
    guestSignupPrefix: "",
    guestProfilePrefix: "To view your profile,",
    guestExploreProfilePrefix: "To explore your profile,",
    guestProfileLoginPrefix: "To view your profile,",
    guestExploreProfileLoginPrefix: "To explore your profile,",
    guestNotificationsPrefix: "To receive notifications,",
    guestAvailabilityPrefix: "To see availability in your country,",
    searchMovies: "Search movies, genre or year",
    chooseGenres: "*Choose up to 3 genres",
    weeklyRecs: "Weekly Recommendations",
    yourWatchlist: "Your Watchlist",
    following: "Following",
    myRating: "My Rating",
    ratingPopoverTitle: "Rate Production",
    ratingPopoverLabel: "Your rating",
    noPoster: "No Poster",
    notificationsTitle: "NOTIFICATIONS",
    notificationsEmpty: "You have no pending notifications.",
    notificationsMarkAllRead: "Mark all as read",
    notificationsGoToPrivateInbox: "Go to Private Inbox",
    notificationsGoToMyActivity: "Go to My Activity",
    notificationsGoToPending: "Go to Pending",
    notificationReplyPlaceholder: "Reply to {username}…",
    notificationReplyButton: "Reply",
    notificationReplySending: "Sending…",
    notificationReplySent: "Reply sent",
    notificationReplyError: "The reply could not be sent.",
    trailerWatch: "Watch trailer",
    trailerTitle: "Trailer",
    trailerLoading: "Loading trailer...",
    trailerUnavailable: "Trailer unavailable",
    trailerError: "Could not load trailer",
    trailerWatchOnYoutube: "Watch on YouTube",
    trailerOpensOnYoutube: "This trailer opens on YouTube",
    trailerExternalOnly: "This trailer is only available on YouTube",
    trailerClose: "Close",

    movieDetailTitle: "Movie Details",
    movieDetailSeriesTitle: "Series Details",
    movieDetailDirector: "Director",
    movieDetailCast: "Cast",
    movieDetailMovie: "Movie",
    movieDetailSeries: "Series",
    movieDetailUnknown: "Unknown",
    movieDetailNoGenre: "No genre",
    movieDetailRatingCountSingular: "rating on RecCool",
    movieDetailRatingCountPlural: "ratings on RecCool",
    movieDetailRatingExplanation: "The overall rating initially uses TMDB's reference rating. As users rate this title on RecCool, RecCool ratings progressively gain more weight. Once the title reaches 100 RecCool ratings, the overall rating is based exclusively on the RecCool community average.",
    movieDetailCommentTitle: "Comment on movie",
    movieDetailSeriesCommentTitle: "Comment on series",
    movieDetailVideoCommentTitle: "Video Reaction",
    movieDetailVideoCountSingular: "video",
    movieDetailVideoCountPlural: "videos",
    movieDetailTrailerCompanionEmpty: "Add your opinion to interact about this production",
    movieDetailVideoRecord: "Record",
    movieDetailVideoUpload: "Upload video",
    movieDetailVideoCancel: "Cancel",
    movieDetailVideoStop: "Stop",
    movieDetailVideoRetake: "Retake",
    movieDetailVideoSend: "Send",
    movieDetailVideoRecording: "Recording",
    movieDetailVideoRotatePortrait: "Rotate your phone to portrait to continue recording.",
    movieDetailVideoUploading: "Uploading",
    movieDetailVideoRequestingPermission: "Requesting permissions…",
    movieDetailVideoPermissionDenied: "Permission denied",
    movieDetailVideoCameraUnavailable: "Camera unavailable",
    movieDetailVideoMicrophoneUnavailable: "Microphone unavailable",
    movieDetailVideoUnsupportedBrowser: "Unsupported browser",
    movieDetailVideoInsecureContext: "HTTPS is required to record video",
    movieDetailVideoCameraBusy: "Camera is busy",
    movieDetailVideoUnknownError: "Unknown error",
    movieDetailVideoTooLong: "Video is too long",
    movieDetailVideoTooLarge: "Video is too large",
    movieDetailVideoUnsupportedFormat: "Unsupported format",
    movieDetailVideoEmpty: "No video comments yet.",
    movieDetailVideoLoadingVideos: "Loading videos…",
    movieDetailVideoLoadError: "Videos could not be loaded.",
    movieDetailVideoReactionError: "Your reaction could not be updated.",
    movieDetailVideoRetry: "Retry",
    movieDetailVideoDelete: "Delete video",
    movieDetailVideoPlay: "Play",
    movieDetailVideoPause: "Pause",
    movieDetailVideoSoundOn: "Turn sound on",
    movieDetailVideoMute: "Mute",
    movieDetailVideoRestart: "Restart",
    movieDetailVideoFullScreen: "Full screen",
    movieDetailVideoExpand: "Expand video",
    movieDetailVideoCloseExpanded: "Close",
    movieDetailVideoExpandedFeed: "Expanded videos",
    movieDetailVideoDeleteConfirm: "Do you want to delete this video?",
    movieDetailVideoDeleteAction: "Delete",
    movieDetailVideoDeleteError: "Video could not be deleted.",
    movieDetailVideoAuthError: "You must sign in to send the video",
    movieDetailVideoNetworkError: "Video could not be sent",
    movieDetailVideoServerError: "Server error",
    movieDetailVideoPermissionInfo: "QNext requires camera and microphone permissions so you can record your videos.",
    movieDetailVideoContinue: "Continue",
    movieDetailVideoCameraOpenError: "Could not open the camera.",
    movieDetailVideoPreviewPlaybackError: "Could not play the preview.",
    movieDetailVideoSelectedReadError: "Could not read the selected video.",
    movieDetailVideoLongerThan20Seconds: "The video exceeds 20 seconds.",
    movieDetailVideoFileTooLarge50Mb: "The video exceeds 50 MB.",
    movieDetailVideoCameraAccessError: "Could not access the camera and microphone.",
    movieDetailVideoRecorderStartError: "Could not start recording.",
    movieDetailVideoCameraPreviewError: "Could not show the camera.",
    movieDetailVideoPreparingCamera: "Preparing camera…",
    movieDetailVideoReadingSelectedFile: "Reading video…",
    movieDetailVideoRecordedCreateError: "The recorded video could not be created. Please try again.",
    movieDetailVideoPreparingPreview: "Preparing preview…",
    movieDetailVideoPreviewTimeout: "The video preview could not be prepared.",
    movieDetailCommentPlaceholder: "Share your post about this movie... Use @ to mention a friend",
    movieDetailSeriesCommentPlaceholder: "Share your post about this series... Use @ to mention a friend",
    movieDetailMentionHelp: "If you select a mention from the list, it will be sent as a private recommendation.",
    movieDetailValidMention: "Valid mention selected",
    movieDetailNoFriendMatches: "No friend matches.",
    movieDetailPost: "Post",
    movieDetailSending: "Sending...",
    movieDetailPublicComments: "Public Comments",
    movieDetailPublicCommentCountSingular: "comment",
    movieDetailPublicCommentCountPlural: "comments",
    movieDetailNoPublicComments: "There are no public comments for this movie yet.",
    movieDetailPublicBadge: "Public",
    movieDetailDirectedBadge: "Directed",
    movieDetailDirectedComments: "Directed Comments",
    movieDetailSearchUser: "Search user",
    movieDetailHasComments: "Has comments",
    movieDetailHasConversation: "Has conversation",
    movieDetailNoComments: "No comments",
    movieDetailAll: "All",
    movieDetailNoDirectedComments: "There are no directed comments for this movie.",
    movieDetailNoDirectedCommentsWithUser: "No directed comments with this user.",
    movieDetailNoConversationMessages: "There are no messages in this conversation.",
    movieDetailDirectReplyPlaceholder: "Write a message...",
    movieDetailReceived: "Received",
    movieDetailSent: "Sent",
    movieDetailHide: "Hide",
    movieDetailShow: "Show",
    movieDetailLoading: "Loading...",
    movieDetailLoadingMovie: "Loading movie...",
    movieDetailLoadingComments: "Loading comments...",
    movieDetailLoadingMoreComments: "Loading more comments...",
    movieDetailLoadingPreviousMessages: "Loading previous messages...",
    movieDetailLoadingFullHistory: "Loading full history...",
    movieDetailMovieLoadError: "We couldn’t load this movie.",
    movieDetailMovieParseError: "We couldn’t load this movie.",
    movieDetailPublicCommentsLoadError: "We couldn’t load public comments.",
    movieDetailDirectedCommentsLoadError: "We couldn’t load directed comments.",
    movieDetailReactionError: "We couldn’t register your reaction right now.",
    movieDetailCommentPostError: "We couldn’t post your comment.",
    movieDetailNoDate: "No date",
    movieDetailLike: "Like",
    movieDetailDislike: "Dislike",
    movieDetailYouLiked: "You liked",
    movieDetailYouDisliked: "You disliked",
    movieDetailMyProfileAvatarLabel: "Go to my profile",
    profileFeedUser: "User",
    profileFeedPersonalDataAvatarLink: "Go to personal data",
    profileFeedAge: "{age} years old",
    profileFeedFavoriteMovies: "My Favorite Productions",
    profileFeedSearchAndFollowFriends: "Search and Follow Friends",
    profileFeedSearchFavoriteMoviePlaceholder: "Search favorite movie {slot} by title, year, genre, director or cast",
    profileFeedTypeAtLeast3Characters: "Type at least 3 characters.",
    profileFeedNoResults: "No results.",
    profileFeedLoading: "Loading...",
    profileFeedLoadingList: "Loading list…",
    profileFeedNoMovies: "No movies",
    profileFeedNoItems: "No items",
    profileFeedFollowing: "Following",
    profileFeedFollowingAndFriends: "Following/Friends",
    profileFeedFollowedByOne: "Has 1 follower",
    profileFeedFollowedByMany: "Has {count} followers",
    profileFeedFollowedByYouOne: "1 user follows you",
    profileFeedFollowedByYouMany: "{count} users follow you",
    profileFeedNoFollowers: "No followers",
    profileFeedFriends: "Friends",
    profileFeedPending: "Pending",
    profileFeedNoPendingRequests: "You have no pending requests",
    profileFeedRequestSent: "Request sent",
    profileFeedRequestReceived: "Request received",
    profileFeedRequestAccepted: "Request accepted",
    profileFeedRequestRejected: "Request rejected",
    profileFeedMyActivity: "My Activity",
    profileFeedPrivateInbox: "Private Inbox",
    profileFeedMyRatings: "My Ratings",
    profileFeedSearchUser: "Search user",
    profileFeedReceived: "Received",
    profileFeedSent: "Sent",
    profileFeedReceivedFrom: "Received from",
    profileFeedSentTo: "Sent to",
    profileFeedNoMessages: "No messages",
    profileFeedHide: "Hide",
    profileFeedShow: "Show",
    profileFeedViewMore: "View more",
    profileFeedViewLess: "View less",
    profileFeedMyList: "My List",
    profileFeedMyRecommendations: "My Recommendations",
    profileFeedRecommendations: "Recommendations",
    profileFeedActions: "Actions",
    profileFeedRecordings: "Reactions",
    profileFeedNoRecordings: "No recordings from people you follow yet.",
    profileFeedFollowingActivityTitle: "Following Activity",
    profileFeedQuickNavigation: "Profile quick navigation",
    emptyFollowingTitle: "You are not following anyone yet.",
    emptyFollowingDescription: "Find and save public profiles of users whose tastes are similar to yours. You will be able to see their recommendations, public comments, ratings, and reactions, and discover productions you will probably love.",
    emptyFriendsTitle: "You have no friends added yet.",
    emptyFriendsDescription: "Add friends here. Even if you do not follow them, you can view their activity by visiting their profile. You can also send them direct messages by mentioning @username within the movie or series you want to discuss.",
    emptyMyActivityTitle: "You have no registered activity yet.",
    emptyMyActivityDescription: "Review your previous interactions: your public comments about movies or series and your reactions to comments from other users.",
    emptyInboxTitle: "No messages yet?",
    emptyInboxDescription: "Review your sent and received direct messages here, along with the movie or series where each conversation started.",
    emptyRatingsTitle: "You have not rated any productions yet.",
    emptyRatingsDescription: "Here you can review the ratings you have given to movies or series and return to each production to update your rating whenever you want.",
    emptyMyListTitle: "No productions to watch yet.",
    emptyMyListDescription: "Add the movies or series you plan to watch. Only you can see this list. Click the 🏷️ tag to save them and never forget them. Once you've watched them, remove them from the list... unless you'd like to watch them again 😉.",
    emptyMyRecommendationsTitle: "No productions to recommend yet.",
    emptyMyRecommendationsDescription: "Add movies or series you loved to this list by clicking the 🎟️ ticket. Your followers and friends will be able to see why you recommend them.",
    emptyFollowingRecommendationsDescription: "When the people you follow—and only the people you follow—recommend movies or series, you will find out about it here.",
    emptyFollowingActionsDescription: "When the people you follow—and only the people you follow—have public interactions, you will also see them here.",
    profileFeedRated: "rated",
    profileFeedCommented: "Commented",
    profileFeedType: "Type:",
    profileFeedGenre: "Genre:",
    profileFeedDirector: "Director:",
    profileFeedCast: "Cast:",
    profileFeedGeneral: "General",
    profileFeedMyRatingUpper: "MY RATING",
    profileFeedOneRating: "1 rating",
    profileFeedManyRatings: "{count} ratings",
    profileFeedMovieTypeMovie: "Movie",
    profileFeedMovieTypeSeries: "Series",
    profileFeedRecent: "Recent",
    profileFeedNow: "Now",
    profileFeedUnknownTitle: "Unknown title",
    profileFeedNoPoster: "No poster",
    profileFeedRetry: "Retry",
    profileFeedLoadMore: "Load more results",
    profileFeedLoadingMoreUsers: "Loading more users…",
    profileFeedLoadingMoreActivity: "Loading more activity...",
    profileFeedLoadingMoreMessages: "Loading more messages...",
    profileFeedLoadingMore: "Loading more...",
    profileFeedNoUsersFound: "No users found",
    profileFeedSearchingUsers: "Searching users…",
    profileFeedYouRatedMovie: "You rated this movie {rating}",
    profileFeedRatedMovie: "Rated this movie {rating}",
    profileFeedYouLikedCommentFrom: "You liked the comment from {username}",
    profileFeedYouDislikedCommentFrom: "You disliked the comment from {username}",
    profileFeedUserLikedYourComment: "{username} liked your comment",
    profileFeedUserDislikedYourComment: "{username} disliked your comment",
    visitedProfileBackToMyProfile: "← Back to my profile",
    visitedProfileUser: "USER",
    visitedProfileAge: "{age} years old",
    visitedProfileFavoriteMovies: "{name}'s Favorites",
    visitedProfileFollowing: "Following",
    visitedProfileFollow: "Follow",
    visitedProfileFriends: "Friends",
    visitedProfileFriendRequest: "Friend Request",
    visitedProfileFriendRequestReceived: "Friend Request",
    visitedProfileSent: "Sent",
    visitedProfileActivity: "{name}'s Activity",
    visitedProfileRecommendations: "Recommendations",
    visitedProfileVideoReactions: "Video reactions",
    visitedProfileNoVideoReactions: "This user hasn't shared any video reactions yet.",
    visitedProfileVideoReactionsError: "This user's video reactions could not be loaded.",
    visitedProfilePreviousVideoReaction: "Previous video reaction",
    visitedProfileNextVideoReaction: "Next video reaction",
    visitedProfilePublicComments: "Public Comments",
    visitedProfileRatings: "Ratings",
    visitedProfileLikesDislikes: "Likes/Dislikes",
    visitedProfileNoRecommendations: "This user has not shared any recommendations yet.",
    visitedProfileNoPublicComments: "This user has not shared any public comments yet.",
    visitedProfileNoRatings: "This user does not have any ratings yet.",
    visitedProfileNoSocialActivity: "This user does not have any visible social activity yet.",
    profileFeedSelectFavoriteProduction: "Select a movie for this slot.",
    favoriteProductionComingSoon: "Coming soon",
    visitedProfileMovieTypeMovie: "Movie",
    visitedProfileMovieTypeSeries: "Series",
    profileFeedMyListRemoveAria: "Remove {title} from My List",
    profileFeedMyRecommendationsRemoveAria: "Remove {title} from My Recommendations",
    personalData: "Personal Data",
    personalDataSubtitle: "Manage your main profile information here.",
    personalDataBasicInfo: "Basic Information",
    personalDataFirstName: "First Name",
    personalDataLastName: "Last Name",
    personalDataEmail: "Email",
    personalDataPersonalInfo: "Personal Information",
    personalDataBirthDate: "Date of Birth",
    personalDataAge: "Age",
    personalDataVisible: "Visible",
    personalDataVisibilityRejected: "This visibility change was rejected. We checked the saved settings again.",
    personalDataVisibilityError: "A visibility change could not be confirmed. Other changes may have been saved.",
    personalDataRequiredBirthDate: "Date of birth is required.",
    personalDataLockedBirthDate: "Your date of birth has already been confirmed and cannot be changed.",
    personalDataGenderIdentity: "Gender Identity",
    personalDataPhotoAvatar: "Photo/Avatar",
    personalDataUploadPhoto: "Upload or change photo",
    personalDataChooseFile: "Choose file",
    personalDataNoFileSelected: "No file selected",
    personalDataSelectedFile: "Selected file",
    personalDataSaveChanges: "Save Changes",
    personalDataYes: "Yes",
    personalDataNo: "No",
    personalDataSelectOption: "Select an option",
    personalDataGenderMan: "Man",
    personalDataGenderWoman: "Woman",
    personalDataGenderNonBinary: "Non-binary",
    personalDataGenderPreferNotToSay: "Prefer not to say",
    policies: "Policies & Terms",
    contactTitle: "Contact Us",
    contactDescription: "RecCool is a social network for discovering, rating, and sharing movies and series, connecting with other users, and finding new titles through community recommendations and experiences. You can also use this space to contact us and respectfully share your questions, comments, requests, and suggestions, which will be received and reviewed by our team.",
    contactSupportIntro: "Need help? You can email us at",
    contactSupportForm: ". If you're signed in, you can also use the form below to send us your questions, comments, or suggestions.",
    contactCategory: "Category",
    contactCategoryPlaceholder: "Select a category",
    contactTechnical: "Technical Support",
    contactCommercial: "Commercial",
    contactRequestsSuggestions: "Requests and Suggestions",
    contactSubject: "Subject",
    contactMessage: "Message",
    contactSend: "Send",
    contactSending: "Sending...",
    contactSuccess: "Your message was sent successfully.",
    contactError: "We couldn't send your message right now. Please try again later.",
    contactCategoryRequired: "Select a category.",
    contactSubjectRequired: "Enter a subject.",
    contactMessageRequired: "Enter a message.",
    privacySecurity: "Privacy & Security",
    privacySecurityConditionsTitle: "PRIVACY CONDITIONS",
    privacySecurityConditionDefaultPublic: "Adult profiles are created as public by default, but you can change this setting whenever you want. Profiles of users under 18 are private.",
    privacySecurityConditionPublicProfiles: "Public profiles can receive followers, follow public profiles, and also have friendships.",
    privacySecurityConditionPrivateProfiles: "Private profiles cannot be followed, but they can follow public profiles and keep friendships.",
    privacySecurityConditionPrivateChange: "If you change your profile to private, you will lose your current followers, but you will keep the profiles you already follow.",
    privacySecurityConditionPublicComments: "Your public comments will remain visible even if your profile is private.",
    privacySecurityConditionRestrictedUser: "If you restrict a user, that person will not be able to access your profile or any content hidden from them by the backend restriction.",
    privacySecurityConditionFriendRequests: "A public profile that restricts friend requests will keep its followers and following, but will lose all current friendships. If friend requests are allowed again, those friendships will not be restored automatically.",
    privacySecurityProfileType: "Profile Type",
    privacySecurityMinorPrivacy: "You can change these settings when you turn 18.",
    privacySecurityAgeUnavailable: "We could not confirm your age or privacy settings.",
    privacySecurityRetry: "Check again",
    privacySecurityValidationRejected: "This change is unavailable. Review your privacy settings.",
    privacySecurityPublic: "Public",
    privacySecurityPrivate: "Private",
    privacySecurityPublicDescription: "Can receive followers and keep friendships.",
    privacySecurityPrivateDescription: "Cannot be followed, but can keep friendships.",
    privacySecurityRestrictFriendRequests: "Restrict Friend Requests",
    privacySecurityRestrictFriendRequestsDescription: "Control whether other users can send you friend requests.",
    privacySecurityConfirmFriendRequestsRestrictionDescription: "By restricting friend requests, all your current friendships will be removed. You will be able to allow requests again later, but removed friendships will not be restored automatically; you will have to add them again one by one.",
    privacySecurityYes: "Yes",
    privacySecurityNo: "No",
    privacySecurityConfirmPrivateTitle: "Confirm Change to Private Profile",
    privacySecurityConfirmPrivateDescription: "By changing your profile to private, your current followers will be removed. You will keep the profiles you already follow and will still be able to interact publicly on movies. Your friendships will not be affected. Do you want to continue?",
    privacySecurityCancel: "Cancel",
    privacySecurityAccept: "Accept",
    privacySecurityConfirmChange: "Confirm Change",
    privacySecurityRestrictUsers: "Restrict Users",
    privacySecuritySearchUserPlaceholder: "Search user by name",
    privacySecuritySearch: "Search",
    privacySecuritySearching: "Searching...",
    privacySecurityResults: "RESULTS",
    privacySecurityAdd: "Add",
    privacySecurityNoResults: "No results",
    privacySecurityRestrictedUsers: "RESTRICTED USERS",
    privacySecurityNoRestrictedUsers: "You currently have no restricted users.",
    privacySecurityRemoveRestriction: "Remove restriction",
    privacySecurityLoading: "Loading...",
    privacySecuritySavingChanges: "Saving changes...",
    privacySecuritySearchingUsers: "Searching users...",
    privacySecurityLoadingRestrictedUsers: "Loading restricted users...",
    privacySecurityPrivacySettingsLoadError: "Your privacy settings could not be loaded.",
    privacySecurityRestrictedUsersLoadError: "The restricted users list could not be loaded.",
    privacySecurityPrivacyUpdated: "Privacy settings were successfully updated.",
    privacySecurityProfileTypeUpdateError: "The profile type could not be updated. Please try again.",
    privacySecurityFriendRequestsUpdateError: "The request restriction could not be updated. Please try again.",
    privacySecuritySearchError: "The user search could not be completed.",
    privacySecurityAlreadyRestricted: "That user is already restricted.",
    privacySecurityUserRestricted: "{username} was successfully restricted.",
    privacySecurityRestrictUserError: "That user could not be restricted.",
    privacySecurityRestrictionRemoved: "The restriction was removed from {username}.",
    privacySecurityRemoveRestrictionError: "The restriction could not be removed right now.",
    logout: "Log Out",
  },
} as const;

type TranslationKey = keyof typeof translations.es;

const COUNTRY_LANGUAGE_MAP: Record<Country, Locale> = {
  CO: "es",
  MX: "es",
  AR: "es",
  CL: "es",
  PE: "es",
  EC: "es",
  VE: "es",
  BO: "es",
  PY: "es",
  UY: "es",
  CR: "es",
  PA: "es",
  GT: "es",
  HN: "es",
  SV: "es",
  NI: "es",
  DO: "es",
  PR: "es",
  ES: "es",
  US: "en",
  CA: "en",
  UK: "en",
  BZ: "en",
  DE: "en",
  AE: "en",
  AU: "en",
};

const SUPPORTED_COUNTRIES = new Set<Country>(Object.keys(COUNTRY_LANGUAGE_MAP) as Country[]);

export interface LocaleSelection {
  country: Country;
  language: Locale;
}

export function isSupportedCountry(value: unknown): value is Country {
  return typeof value === "string" && SUPPORTED_COUNTRIES.has(value.toUpperCase() as Country);
}

export function normalizeCountry(value: unknown): Country {
  return isSupportedCountry(value) ? (value.toUpperCase() as Country) : "CO";
}

function parseStoredLocaleSelection(value: string | null): LocaleSelection {
  if (!value) return { country: "CO", language: "es" };

  try {
    const parsed = JSON.parse(value) as Partial<LocaleSelection> | null;
    const country = normalizeCountry(parsed?.country);
    return { country, language: countryToLocale(country) };
  } catch {
    const country = normalizeCountry(value);
    return { country, language: countryToLocale(country) };
  }
}

export function countryToLocale(country: Country): Locale { return COUNTRY_LANGUAGE_MAP[country] ?? "es"; }
export function localeToCountry(locale: Locale): Country { return locale === "en" ? "US" : "CO"; }

function normalizeUsername(username?: string | null): string | null {
  if (typeof username !== "string") return null;
  const normalized = username.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

export function resolveLocaleScope(scope?: LocaleUserScope | null): string | null {
  if (!scope) return null;
  if (scope.userId !== null && scope.userId !== undefined) {
    const normalizedId = String(scope.userId).trim();
    if (normalizedId) return `id:${normalizedId}`;
  }

  const normalizedUsername = normalizeUsername(scope.username);
  return normalizedUsername ? `username:${normalizedUsername}` : null;
}

export function setActiveLocaleScope(scope?: LocaleUserScope | null): Country {
  if (typeof window === "undefined") return "CO";
  const scopeKey = resolveLocaleScope(scope);
  const country = getStoredCountry();
  window.dispatchEvent(new CustomEvent(localeEventName, { detail: { country, language: countryToLocale(country), locale: countryToLocale(country), scopeKey } }));
  return country;
}

export function hasStoredCountryPreference(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) !== null;
}

export function getStoredCountry(scope?: LocaleUserScope | null): Country {
  void scope; // Kept for call-site compatibility; country preference is intentionally global.
  if (typeof window === "undefined") return "CO";
  const value = window.localStorage.getItem(STORAGE_KEY);
  return parseStoredLocaleSelection(value).country;
}

export function getStoredLocaleSelection(scope?: LocaleUserScope | null): LocaleSelection {
  const country = getStoredCountry(scope);
  return { country, language: countryToLocale(country) };
}

export function setStoredCountry(country: Country, scope?: LocaleUserScope | null) {
  void scope; // Kept for call-site compatibility; country preference is intentionally global.
  if (typeof window === "undefined") return;
  const selection = JSON.stringify({ country, language: countryToLocale(country) });

  window.localStorage.setItem(STORAGE_KEY, selection);
  window.dispatchEvent(new CustomEvent(localeEventName, { detail: { country, language: countryToLocale(country), locale: countryToLocale(country) } }));
}

export function t(locale: Locale, key: TranslationKey): string {
  return translations[locale]?.[key] ?? translations.es[key] ?? key;
}

export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

export function formatProfileFeedRelativeDate(locale: Locale, iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t(locale, "profileFeedRecent");

  const elapsedMs = Date.now() - date.getTime();
  const elapsedMinutes = Math.floor(elapsedMs / 60000);

  if (elapsedMinutes < 1) return t(locale, "profileFeedNow");
  if (elapsedMinutes < 60) return locale === "en" ? `${elapsedMinutes} min ago` : `Hace ${elapsedMinutes} min`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return locale === "en" ? `${elapsedHours} h ago` : `Hace ${elapsedHours} h`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return locale === "en" ? `${elapsedDays} d ago` : `Hace ${elapsedDays} d`;

  return formatProfileFeedAbsoluteDate(locale, date);
}

export function formatProfileFeedAbsoluteDate(locale: Locale, date: Date): string {
  const months = locale === "en"
    ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    : ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const day = String(date.getDate()).padStart(2, "0");
  const month = months[date.getMonth()] ?? "";
  const year = date.getFullYear();
  return locale === "en" ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
}

export function formatProfileFeedRatingsCount(locale: Locale, count: number | null | undefined): string | null {
  const normalizedCount = typeof count === "number" && Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (normalizedCount <= 0) return null;
  return interpolate(t(locale, normalizedCount === 1 ? "profileFeedOneRating" : "profileFeedManyRatings"), { count: normalizedCount });
}

export function translateProfileFeedMovieType(locale: Locale, value?: string | null): string {
  const normalized = value?.trim().toLocaleLowerCase();
  if (normalized === "movie") return t(locale, "profileFeedMovieTypeMovie");
  if (normalized === "series") return t(locale, "profileFeedMovieTypeSeries");
  return value || "-";
}

export function translateVisitedProfileMovieType(locale: Locale, value?: string | null): string {
  const normalized = value?.trim().toLocaleLowerCase();
  if (normalized === "movie") return t(locale, "visitedProfileMovieTypeMovie");
  if (normalized === "series") return t(locale, "visitedProfileMovieTypeSeries");
  return value || "-";
}

const VISIBLE_GENRE_TRANSLATIONS_ES: Record<string, string> = {
  action: "Acción",
  animation: "Animación",
  comedy: "Comedia",
  documentary: "Documental",
  drama: "Drama",
  horror: "Horror",
  musical: "Musical",
  "sci-fi": "Ciencia ficción",
};

const VISIBLE_GENRE_SEPARATOR_REGEX = /(\s*[,|]\s*)/;

function translateVisibleGenreToken(locale: Locale, value: string): string {
  const normalized = value.trim();
  if (!normalized) return "";
  if (locale === "en") return normalized;

  return VISIBLE_GENRE_TRANSLATIONS_ES[normalized.toLocaleLowerCase()] ?? normalized;
}

export function formatGenresByLocale(locale: Locale, values?: string[] | string | null): string {
  if (Array.isArray(values)) {
    const translatedGenres = values
      .map((value) => translateVisibleGenreToken(locale, value))
      .filter(Boolean);
    return translatedGenres.length ? translatedGenres.join(", ") : "-";
  }

  if (typeof values !== "string") return "-";

  const trimmedValue = values.trim();
  if (!trimmedValue) return "-";

  return trimmedValue
    .split(VISIBLE_GENRE_SEPARATOR_REGEX)
    .map((part) => (VISIBLE_GENRE_SEPARATOR_REGEX.test(part) ? part : translateVisibleGenreToken(locale, part)))
    .join("") || "-";
}

export function translateVisibleGenre(locale: Locale, value?: string | null): string {
  return formatGenresByLocale(locale, value);
}

export function translateVisibleGenres(locale: Locale, values?: string[] | string | null): string {
  return formatGenresByLocale(locale, values);
}

export function resolveMovieTitles(locale: Locale, titleSpanish?: string | null, titleEnglish?: string | null, fallback?: string | null) {
  const es = titleSpanish?.trim() || null;
  const en = titleEnglish?.trim() || null;
  const base = fallback?.trim() || null;
  const primary = locale === "en" ? en ?? es ?? base ?? "Sin título" : es ?? en ?? base ?? "Sin título";
  const secondaryCandidate = locale === "en" ? es : en;
  const secondary = secondaryCandidate && secondaryCandidate !== primary ? secondaryCandidate : null;
  return { primary, secondary };
}

export function resolveSynopsis(locale: Locale, synopsis?: string | null, synopsisEs?: string | null) {
  if (locale === "en") return synopsis?.trim() || synopsisEs?.trim() || "";
  return synopsisEs?.trim() || synopsis?.trim() || "";
}
