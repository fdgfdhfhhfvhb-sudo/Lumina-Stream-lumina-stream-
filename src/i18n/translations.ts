import { LanguageCode } from '../types/streaming';

export interface TranslationDictionary {
  brandName: string;
  splashTagline: string;
  enterName: {
    title: string;
    subtitle: string;
    placeholder: string;
    continueBtn: string;
    errorEmpty: string;
    noAccountNote: string;
    childModeOption: string;
  };
  nav: {
    home: string;
    search: string;
    liveTv: string;
    series: string;
    movies: string;
    watchlist: string;
    profile: string;
    back: string;
    tvHint: string;
  };
  home: {
    greeting: string;
    subtitle: string;
    featured: string;
    continueWatching: string;
    myWatchlist: string;
    trending: string;
    popularMovies: string;
    popularSeries: string;
    recentlyAdded: string;
    recommended: string;
    emptyContinueTitle: string;
    emptyContinueDesc: string;
    emptyWatchlistTitle: string;
    emptyWatchlistDesc: string;
    browseCatalog: string;
    exploreMovies: string;
    playNow: string;
    moreInfo: string;
    addWatchlist: string;
    inWatchlist: string;
    resume: string;
    episodeShort: string;
    minutesLeft: string;
  };
  catalog: {
    moviesTitle: string;
    moviesSubtitle: string;
    seriesTitle: string;
    seriesSubtitle: string;
    watchlistTitle: string;
    watchlistSubtitle: string;
    allGenres: string;
    sortPopular: string;
    sortNewest: string;
    sortTitle: string;
    sortDuration: string;
    filterPlaceholder: string;
    noMatchesTitle: string;
    noMatchesDesc: string;
    resetFilters: string;
    movieType: string;
    seriesType: string;
    seasonsCount: string;
    seasonSingle: string;
    lockedByParental: string;
    unlockPrompt: string;
  };
  search: {
    title: string;
    placeholder: string;
    suggestionsTitle: string;
    recentSearches: string;
    clearHistory: string;
    allCategories: string;
    moviesOnly: string;
    seriesOnly: string;
    resultsCount: string;
    emptyTitle: string;
    emptyDesc: string;
    startTypingTitle: string;
    startTypingDesc: string;
  };
  liveTv: {
    title: string;
    subtitle: string;
    featuredChannels: string;
    allChannels: string;
    liveBadge: string;
    watchChannel: string;
    channelNumber: string;
    categories: {
      All: string;
      News: string;
      Cinema: string;
      Documentary: string;
      Science: string;
      Music: string;
      Kids: string;
    };
    switchChannel: string;
    streamUnavailable: string;
    streamUnavailableDesc: string;
    retryStream: string;
    customStreamHint: string;
  };
  details: {
    playNow: string;
    resumePlay: string;
    addWatchlist: string;
    removeWatchlist: string;
    cast: string;
    directors: string;
    quality: string;
    ageRating: string;
    duration: string;
    releaseYear: string;
    seasonsAndEpisodes: string;
    season: string;
    episode: string;
    relatedTitles: string;
    customUrlButton: string;
    customUrlSaved: string;
    minutesUnit: string;
  };
  player: {
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    exitFullscreen: string;
    speed: string;
    quality: string;
    autoQuality: string;
    subtitles: string;
    subtitlesOff: string;
    audio: string;
    backToDetails: string;
    resumedFrom: string;
    shortcutsHint: string;
    errorTitle: string;
    errorDesc: string;
    retry: string;
    useCustomUrl: string;
    applyUrl: string;
    urlPlaceholder: string;
    nextEpisode: string;
  };
  offline: {
    title: string;
    message: string;
    retryBtn: string;
    checking: string;
    stillOffline: string;
    autoRestoreNote: string;
  };
  profile: {
    title: string;
    activeProfile: string;
    switchProfile: string;
    createProfile: string;
    editName: string;
    saveName: string;
    deleteProfile: string;
    chooseAvatar: string;
    newProfilePlaceholder: string;
    languageTitle: string;
    languageDesc: string;
    parentalTitle: string;
    parentalDesc: string;
    childFriendlyMode: string;
    maxAgeRating: string;
    restrictedGenres: string;
    parentalPinLabel: string;
    setPin: string;
    removePin: string;
    pinPlaceholder: string;
    enterPinTitle: string;
    enterPinDesc: string;
    wrongPin: string;
    unlockBtn: string;
    cancel: string;
    watchHistoryTitle: string;
    clearHistory: string;
    emptyHistory: string;
    removeEntry: string;
    savedWatchlistTitle: string;
    emptyWatchlist: string;
    customStreamsTitle: string;
    customStreamsDesc: string;
    clearCustomStreams: string;
    completedLabel: string;
    inProgressLabel: string;
    cannotDeleteLast: string;
  };
  genres: Record<string, string>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brandName: 'Lumina Stream',
    splashTagline: 'Cinema without boundaries',
    enterName: {
      title: 'Who is watching today?',
      subtitle: 'Enter your display name to personalize your watchlist, playback progress, and preferences on this device.',
      placeholder: 'Enter your name',
      continueBtn: 'Start Watching',
      errorEmpty: 'Please enter a display name to continue.',
      noAccountNote: 'No email, password, or registration required. Everything stays locally on your device.',
      childModeOption: 'Set up as a Kid-Friendly profile (G / PG only)',
    },
    nav: {
      home: 'Home',
      search: 'Search',
      liveTv: 'Live TV',
      series: 'Series',
      movies: 'Movies',
      watchlist: 'My Watchlist',
      profile: 'Profile',
      back: 'Back',
      tvHint: 'Use remote arrows to navigate, OK to select, Back to return',
    },
    home: {
      greeting: 'Welcome back, {name}',
      subtitle: 'Curated cinema, original series, and live broadcasts in crisp obsidian glass.',
      featured: 'Featured Originals',
      continueWatching: 'Continue Watching',
      myWatchlist: 'My Watchlist',
      trending: 'Trending Now',
      popularMovies: 'Popular Movies',
      popularSeries: 'Popular Series',
      recentlyAdded: 'Recently Added',
      recommended: 'Recommended For You',
      emptyContinueTitle: 'No titles in progress yet',
      emptyContinueDesc: 'Start watching any movie or episode and your exact playback position will appear here automatically.',
      emptyWatchlistTitle: 'Your watchlist is empty',
      emptyWatchlistDesc: 'Tap Add to Watchlist on any movie or series to keep it ready for later.',
      browseCatalog: 'Explore Catalog',
      exploreMovies: 'Browse Movies',
      playNow: 'Play Now',
      moreInfo: 'More Details',
      addWatchlist: 'Add to Watchlist',
      inWatchlist: 'In My Watchlist',
      resume: 'Resume',
      episodeShort: 'S{s} · E{e}',
      minutesLeft: '{m}m left',
    },
    catalog: {
      moviesTitle: 'Movies',
      moviesSubtitle: 'Feature films across sci-fi, neo-noir, drama, and documentary cinema.',
      seriesTitle: 'Series',
      seriesSubtitle: 'Multi-season dramas, mysteries, and investigative docuseries.',
      watchlistTitle: 'My Watchlist',
      watchlistSubtitle: 'Titles you explicitly saved to watch on this profile.',
      allGenres: 'All Genres',
      sortPopular: 'Most Popular',
      sortNewest: 'Newest Releases',
      sortTitle: 'Title A–Z',
      sortDuration: 'Duration',
      filterPlaceholder: 'Filter by title, cast, or director...',
      noMatchesTitle: 'No matching titles found',
      noMatchesDesc: 'Try adjusting your active genre filters, search query, or parental rating ceiling.',
      resetFilters: 'Reset Filters',
      movieType: 'Movie',
      seriesType: 'Series',
      seasonsCount: '{n} Seasons',
      seasonSingle: '1 Season',
      lockedByParental: 'Restricted by Parental Controls',
      unlockPrompt: 'Unlock with Parental PIN',
    },
    search: {
      title: 'Search Lumina',
      placeholder: 'Search movies, series, genres, or cast members...',
      suggestionsTitle: 'Suggested Searches',
      recentSearches: 'Recent Searches',
      clearHistory: 'Clear History',
      allCategories: 'All',
      moviesOnly: 'Movies',
      seriesOnly: 'Series',
      resultsCount: '{n} results',
      emptyTitle: 'Nothing matched your search',
      emptyDesc: 'Check spelling or try searching by a genre, actor name, or director.',
      startTypingTitle: 'Find your next watch',
      startTypingDesc: 'Search instantly across titles, genres, cast, and directors.',
    },
    liveTv: {
      title: 'Live TV',
      subtitle: 'Live channels, 24/7 cinema streams, documentaries, and curated feeds.',
      featuredChannels: 'Featured Live Channels',
      allChannels: 'All Channels',
      liveBadge: 'LIVE',
      watchChannel: 'Watch Live',
      channelNumber: 'CH {n}',
      categories: {
        All: 'All Channels',
        News: 'News',
        Cinema: 'Cinema',
        Documentary: 'Documentary',
        Science: 'Science',
        Music: 'Music',
        Kids: 'Kids',
      },
      switchChannel: 'Switch Channel',
      streamUnavailable: 'Live stream unavailable',
      streamUnavailableDesc: 'This broadcast feed could not be loaded right now. Check your custom stream URL or switch to another channel.',
      retryStream: 'Retry Broadcast',
      customStreamHint: 'Set custom HLS (.m3u8) or MP4 URL',
    },
    details: {
      playNow: 'Play Now',
      resumePlay: 'Resume Playback',
      addWatchlist: 'Add to Watchlist',
      removeWatchlist: 'Remove from Watchlist',
      cast: 'Cast',
      directors: 'Directed by',
      quality: 'Video Quality',
      ageRating: 'Maturity Rating',
      duration: 'Duration',
      releaseYear: 'Release Year',
      seasonsAndEpisodes: 'Seasons & Episodes',
      season: 'Season {n}',
      episode: 'Episode {n}',
      relatedTitles: 'More Like This',
      customUrlButton: 'Custom Stream URL',
      customUrlSaved: 'Custom stream URL saved for this profile.',
      minutesUnit: 'min',
    },
    player: {
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute',
      unmute: 'Unmute',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      speed: 'Playback Speed',
      quality: 'Quality',
      autoQuality: 'Auto',
      subtitles: 'Subtitles',
      subtitlesOff: 'Off',
      audio: 'Audio',
      backToDetails: 'Back',
      resumedFrom: 'Resumed from {time}',
      shortcutsHint: 'Space: Play/Pause · Arrows: Seek · M: Mute · F: Fullscreen',
      errorTitle: 'Playback interrupted',
      errorDesc: 'The configured video stream could not be decoded or reached. You can retry or attach your own direct MP4 / HLS (.m3u8) URL below.',
      retry: 'Retry Stream',
      useCustomUrl: 'Load Custom Stream URL',
      applyUrl: 'Play URL',
      urlPlaceholder: 'https://example.com/stream.m3u8 or .mp4',
      nextEpisode: 'Next Episode',
    },
    offline: {
      title: 'No Internet Connection',
      message: 'Your device appears to be offline. Streaming playback and live broadcasts require an active connection.',
      retryBtn: 'Retry Connection',
      checking: 'Checking connection...',
      stillOffline: 'Still offline. Waiting for your network to reconnect.',
      autoRestoreNote: 'Lumina Stream will automatically return to your previous page once connectivity is restored.',
    },
    profile: {
      title: 'Profiles & Settings',
      activeProfile: 'Active Profile',
      switchProfile: 'Switch Profile',
      createProfile: 'Add Profile',
      editName: 'Rename',
      saveName: 'Save',
      deleteProfile: 'Delete',
      chooseAvatar: 'Profile Avatar',
      newProfilePlaceholder: 'New profile name...',
      languageTitle: 'Interface Language',
      languageDesc: 'Choose English, French, or Arabic (with full right-to-left layout).',
      parentalTitle: 'Parental Controls',
      parentalDesc: 'Restrict mature ratings, block specific categories, and protect settings with a 4-digit PIN.',
      childFriendlyMode: 'Kid-Friendly Profile',
      maxAgeRating: 'Maximum Allowed Age Rating',
      restrictedGenres: 'Restricted Categories',
      parentalPinLabel: 'Parental PIN Lock',
      setPin: 'Set 4-Digit PIN',
      removePin: 'Remove PIN',
      pinPlaceholder: '4 digits',
      enterPinTitle: 'Parental PIN Required',
      enterPinDesc: 'Enter your 4-digit parental PIN to continue.',
      wrongPin: 'Incorrect PIN. Please try again.',
      unlockBtn: 'Unlock',
      cancel: 'Cancel',
      watchHistoryTitle: 'Watch History',
      clearHistory: 'Clear Watch History',
      emptyHistory: 'You have not watched any titles on this profile yet.',
      removeEntry: 'Remove',
      savedWatchlistTitle: 'Saved Watchlist',
      emptyWatchlist: 'No titles saved to your watchlist yet.',
      customStreamsTitle: 'Custom Stream URLs',
      customStreamsDesc: 'Provide your own authorized MP4 or HLS (.m3u8) URLs for any title or channel.',
      clearCustomStreams: 'Reset Custom URLs',
      completedLabel: 'Completed',
      inProgressLabel: 'In Progress',
      cannotDeleteLast: 'At least one profile must remain on this device.',
    },
    genres: {
      'Sci-Fi': 'Sci-Fi',
      Thriller: 'Thriller',
      Drama: 'Drama',
      Documentary: 'Documentary',
      Mystery: 'Mystery',
      Action: 'Action',
      Adventure: 'Adventure',
      Crime: 'Crime',
      Family: 'Family',
      Animation: 'Animation',
    },
  },
  fr: {
    brandName: 'Lumina Stream',
    splashTagline: 'Le cinéma sans frontières',
    enterName: {
      title: 'Qui regarde aujourd’hui ?',
      subtitle: 'Saisissez votre nom pour personnaliser votre liste, votre progression et vos préférences sur cet appareil.',
      placeholder: 'Entrez votre prénom',
      continueBtn: 'Commencer',
      errorEmpty: 'Veuillez saisir un nom pour continuer.',
      noAccountNote: 'Aucun e-mail, mot de passe ou inscription requis. Vos données restent localement sur cet appareil.',
      childModeOption: 'Configurer en profil Enfant (G / PG uniquement)',
    },
    nav: {
      home: 'Accueil',
      search: 'Recherche',
      liveTv: 'TV en direct',
      series: 'Séries',
      movies: 'Films',
      watchlist: 'Ma Liste',
      profile: 'Profil',
      back: 'Retour',
      tvHint: 'Utilisez les flèches pour naviguer, OK pour valider, Retour pour revenir',
    },
    home: {
      greeting: 'Bon retour, {name}',
      subtitle: 'Cinéma d’auteur, séries originales et chaînes en direct dans une interface verre obsidienne.',
      featured: 'Sélection à la une',
      continueWatching: 'Reprendre la lecture',
      myWatchlist: 'Ma Liste',
      trending: 'Tendances actuelles',
      popularMovies: 'Films populaires',
      popularSeries: 'Séries populaires',
      recentlyAdded: 'Ajouts récents',
      recommended: 'Recommandé pour vous',
      emptyContinueTitle: 'Aucune lecture en cours',
      emptyContinueDesc: 'Lancez un film ou un épisode pour retrouver ici votre progression exacte automatiquement.',
      emptyWatchlistTitle: 'Votre liste est vide',
      emptyWatchlistDesc: 'Appuyez sur Ajouter à ma liste sur un titre pour le sauvegarder ici.',
      browseCatalog: 'Explorer le catalogue',
      exploreMovies: 'Parcourir les films',
      playNow: 'Regarder',
      moreInfo: 'Plus d’infos',
      addWatchlist: 'Ajouter à ma liste',
      inWatchlist: 'Dans ma liste',
      resume: 'Reprendre',
      episodeShort: 'S{s} · É{e}',
      minutesLeft: '{m} min restantes',
    },
    catalog: {
      moviesTitle: 'Films',
      moviesSubtitle: 'Longs métrages de science-fiction, polar, drame et documentaire.',
      seriesTitle: 'Séries',
      seriesSubtitle: 'Séries multi-saisons, thrillers et documentaires immersifs.',
      watchlistTitle: 'Ma Liste',
      watchlistSubtitle: 'Les titres que vous avez enregistrés pour ce profil.',
      allGenres: 'Tous les genres',
      sortPopular: 'Les plus populaires',
      sortNewest: 'Plus récents',
      sortTitle: 'Titre A–Z',
      sortDuration: 'Durée',
      filterPlaceholder: 'Filtrer par titre, acteur ou réalisateur...',
      noMatchesTitle: 'Aucun titre trouvé',
      noMatchesDesc: 'Essayez de modifier vos filtres de genre, votre recherche ou le contrôle parental.',
      resetFilters: 'Réinitialiser',
      movieType: 'Film',
      seriesType: 'Série',
      seasonsCount: '{n} Saisons',
      seasonSingle: '1 Saison',
      lockedByParental: 'Restreint par le contrôle parental',
      unlockPrompt: 'Déverrouiller avec le code PIN',
    },
    search: {
      title: 'Rechercher',
      placeholder: 'Rechercher films, séries, genres ou acteurs...',
      suggestionsTitle: 'Suggestions',
      recentSearches: 'Recherches récentes',
      clearHistory: 'Effacer l’historique',
      allCategories: 'Tout',
      moviesOnly: 'Films',
      seriesOnly: 'Séries',
      resultsCount: '{n} résultats',
      emptyTitle: 'Aucun résultat trouvé',
      emptyDesc: 'Vérifiez l’orthographe ou essayez un genre, un acteur ou un réalisateur.',
      startTypingTitle: 'Trouvez votre prochain programme',
      startTypingDesc: 'Filtrage instantané par titre, genre, distribution et réalisation.',
    },
    liveTv: {
      title: 'TV en direct',
      subtitle: 'Chaînes en direct, cinéma continu, documentaires et flux thématiques.',
      featuredChannels: 'Chaînes en vedette',
      allChannels: 'Toutes les chaînes',
      liveBadge: 'DIRECT',
      watchChannel: 'Regarder',
      channelNumber: 'CH {n}',
      categories: {
        All: 'Toutes',
        News: 'Actualités',
        Cinema: 'Cinéma',
        Documentary: 'Documentaire',
        Science: 'Science',
        Music: 'Musique',
        Kids: 'Jeunesse',
      },
      switchChannel: 'Changer de chaîne',
      streamUnavailable: 'Flux en direct indisponible',
      streamUnavailableDesc: 'Ce flux n’a pas pu être chargé pour le moment. Vérifiez l’URL personnalisée ou changez de chaîne.',
      retryStream: 'Réessayer',
      customStreamHint: 'Définir une URL HLS (.m3u8) ou MP4',
    },
    details: {
      playNow: 'Lire maintenant',
      resumePlay: 'Reprendre la lecture',
      addWatchlist: 'Ajouter à ma liste',
      removeWatchlist: 'Retirer de ma liste',
      cast: 'Distribution',
      directors: 'Réalisation',
      quality: 'Qualité vidéo',
      ageRating: 'Classification',
      duration: 'Durée',
      releaseYear: 'Année',
      seasonsAndEpisodes: 'Saisons et épisodes',
      season: 'Saison {n}',
      episode: 'Épisode {n}',
      relatedTitles: 'Titres similaires',
      customUrlButton: 'URL de flux personnalisée',
      customUrlSaved: 'URL personnalisée enregistrée pour ce profil.',
      minutesUnit: 'min',
    },
    player: {
      play: 'Lecture',
      pause: 'Pause',
      mute: 'Muet',
      unmute: 'Activer le son',
      fullscreen: 'Plein écran',
      exitFullscreen: 'Quitter le plein écran',
      speed: 'Vitesse',
      quality: 'Qualité',
      autoQuality: 'Auto',
      subtitles: 'Sous-titres',
      subtitlesOff: 'Désactivés',
      audio: 'Audio',
      backToDetails: 'Retour',
      resumedFrom: 'Repris à {time}',
      shortcutsHint: 'Espace : Lecture/Pause · Flèches : Avancer · M : Son · F : Plein écran',
      errorTitle: 'Lecture interrompue',
      errorDesc: 'Le flux vidéo n’a pas pu être lu. Vous pouvez réessayer ou saisir votre propre URL MP4 / HLS (.m3u8).',
      retry: 'Réessayer',
      useCustomUrl: 'Charger une URL personnalisée',
      applyUrl: 'Lire l’URL',
      urlPlaceholder: 'https://exemple.com/flux.m3u8 ou .mp4',
      nextEpisode: 'Épisode suivant',
    },
    offline: {
      title: 'Aucune connexion Internet',
      message: 'Votre appareil semble hors ligne. La lecture vidéo et les chaînes en direct nécessitent une connexion active.',
      retryBtn: 'Réessayer la connexion',
      checking: 'Vérification...',
      stillOffline: 'Toujours hors ligne. En attente du retour du réseau.',
      autoRestoreNote: 'Lumina Stream reviendra automatiquement à la page précédente dès le retour de la connexion.',
    },
    profile: {
      title: 'Profils et paramètres',
      activeProfile: 'Profil actif',
      switchProfile: 'Changer de profil',
      createProfile: 'Nouveau profil',
      editName: 'Renommer',
      saveName: 'Enregistrer',
      deleteProfile: 'Supprimer',
      chooseAvatar: 'Avatar du profil',
      newProfilePlaceholder: 'Nom du nouveau profil...',
      languageTitle: 'Langue de l’interface',
      languageDesc: 'Choisissez entre Français, Anglais ou Arabe (avec mise en page RTL).',
      parentalTitle: 'Contrôle parental',
      parentalDesc: 'Limitez les classifications d’âge, bloquez des catégories et protégez l’accès par code PIN.',
      childFriendlyMode: 'Profil adapté aux enfants',
      maxAgeRating: 'Classification maximale autorisée',
      restrictedGenres: 'Catégories restreintes',
      parentalPinLabel: 'Verrouillage par code PIN',
      setPin: 'Définir un code à 4 chiffres',
      removePin: 'Supprimer le PIN',
      pinPlaceholder: '4 chiffres',
      enterPinTitle: 'Code PIN parental requis',
      enterPinDesc: 'Saisissez votre code PIN à 4 chiffres pour continuer.',
      wrongPin: 'Code PIN incorrect. Veuillez réessayer.',
      unlockBtn: 'Déverrouiller',
      cancel: 'Annuler',
      watchHistoryTitle: 'Historique de lecture',
      clearHistory: 'Effacer l’historique',
      emptyHistory: 'Vous n’avez encore regardé aucun titre sur ce profil.',
      removeEntry: 'Retirer',
      savedWatchlistTitle: 'Contenu enregistré',
      emptyWatchlist: 'Aucun titre enregistré dans votre liste pour le moment.',
      customStreamsTitle: 'URLs de flux personnalisées',
      customStreamsDesc: 'Associez vos propres flux MP4 ou HLS (.m3u8) autorisés.',
      clearCustomStreams: 'Réinitialiser les URLs',
      completedLabel: 'Terminé',
      inProgressLabel: 'En cours',
      cannotDeleteLast: 'Au moins un profil doit rester sur cet appareil.',
    },
    genres: {
      'Sci-Fi': 'Science-Fiction',
      Thriller: 'Thriller',
      Drama: 'Drame',
      Documentary: 'Documentaire',
      Mystery: 'Mystère',
      Action: 'Action',
      Adventure: 'Aventure',
      Crime: 'Policier',
      Family: 'Famille',
      Animation: 'Animation',
    },
  },
  ar: {
    brandName: 'لومينا ستريم',
    splashTagline: 'سينما بلا حدود',
    enterName: {
      title: 'من يشاهد اليوم؟',
      subtitle: 'أدخل اسم العرض الخاص بك لتخصيص قائمة المشاهدة وسجل التقدم والإعدادات على هذا الجهاز.',
      placeholder: 'أدخل اسمك',
      continueBtn: 'ابدأ المشاهدة',
      errorEmpty: 'يرجى إدخال اسم للمتابعة.',
      noAccountNote: 'لا يتطلب بريدًا إلكترونيًا أو كلمة مرور أو تسجيل حساب. تُحفظ جميع البيانات محليًا على جهازك.',
      childModeOption: 'إعداد كملف مناسب للأطفال (G / PG فقط)',
    },
    nav: {
      home: 'الرئيسية',
      search: 'البحث',
      liveTv: 'البث المباشر',
      series: 'المسلسلات',
      movies: 'الأفلام',
      watchlist: 'قائمتي',
      profile: 'الملف الشخصي',
      back: 'رجوع',
      tvHint: 'استخدم أسهم جهاز التحكم للتنقل، وموافق للاختيار، والعودة للرجوع',
    },
    home: {
      greeting: 'مرحبًا بعودتك، {name}',
      subtitle: 'أفلام مختارة ومسلسلات أصلية وقنوات بث مباشر بتصميم زجاجي داكن أنيق.',
      featured: 'أعمال مميزة',
      continueWatching: 'متابعة المشاهدة',
      myWatchlist: 'قائمتي',
      trending: 'الأكثر رواجًا',
      popularMovies: 'أفلام شائعة',
      popularSeries: 'مسلسلات شائعة',
      recentlyAdded: 'أُضيف حديثًا',
      recommended: 'مقترح لك',
      emptyContinueTitle: 'لا توجد أعمال قيد المشاهدة بعد',
      emptyContinueDesc: 'ابدأ بمشاهدة أي فيلم أو حلقة وسيظهر تقدمك الدقيق هنا تلقائيًا.',
      emptyWatchlistTitle: 'قائمتك فارغة حاليًا',
      emptyWatchlistDesc: 'اضغط على إضافة إلى قائمتي في أي فيلم أو مسلسل لحفظه للمشاهدة لاحقًا.',
      browseCatalog: 'تصفح المكتبة',
      exploreMovies: 'استكشف الأفلام',
      playNow: 'شاهد الآن',
      moreInfo: 'التفاصيل',
      addWatchlist: 'إضافة إلى قائمتي',
      inWatchlist: 'في قائمتي',
      resume: 'استئناف',
      episodeShort: 'م{s} · ح{e}',
      minutesLeft: 'متبقي {m} د',
    },
    catalog: {
      moviesTitle: 'الأفلام',
      moviesSubtitle: 'أفلام سينمائية في الخيال العلمي والإثارة والدراما والوثائقيات.',
      seriesTitle: 'المسلسلات',
      seriesSubtitle: 'مسلسلات متعددة المواسم وأعمال غموض ووثائقيات متعمقة.',
      watchlistTitle: 'قائمتي',
      watchlistSubtitle: 'الأعمال التي قمت بحفظها يدويًا في هذا الملف الشخصي.',
      allGenres: 'جميع التصنيفات',
      sortPopular: 'الأكثر شعبية',
      sortNewest: 'الأحدث إصدارًا',
      sortTitle: 'الترتيب الأبجدي',
      sortDuration: 'المدة',
      filterPlaceholder: 'ابحث بالعنوان أو الممثل أو المخرج...',
      noMatchesTitle: 'لم يتم العثور على نتائج',
      noMatchesDesc: 'جرّب تغيير تصنيف النوع أو عبارة البحث أو قيود الرقابة الأبوية.',
      resetFilters: 'إعادة ضبط الفلاتر',
      movieType: 'فيلم',
      seriesType: 'مسلسل',
      seasonsCount: '{n} مواسم',
      seasonSingle: 'موسم واحد',
      lockedByParental: 'مقيد بالرقابة الأبوية',
      unlockPrompt: 'فتح برمز الرقابة الأبوية',
    },
    search: {
      title: 'البحث في لومينا',
      placeholder: 'ابحث عن الأفلام أو المسلسلات أو التصنيفات أو الممثلين...',
      suggestionsTitle: 'اقتراحات البحث',
      recentSearches: 'عمليات البحث الأخيرة',
      clearHistory: 'مسح السجل',
      allCategories: 'الكل',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      resultsCount: '{n} نتيجة',
      emptyTitle: 'لا توجد نتائج مطابقة',
      emptyDesc: 'تحقق من الكتابة أو جرّب البحث باسم التصنيف أو الممثل أو المخرج.',
      startTypingTitle: 'اكتشف ما تشاهده تاليًا',
      startTypingDesc: 'بحث فوري عبر العناوين والتصنيفات وطاقم التمثيل والإخراج.',
    },
    liveTv: {
      title: 'البث المباشر',
      subtitle: 'قنوات تلفزيونية مباشرة وبث سينمائي ووثائقي متواصل.',
      featuredChannels: 'القنوات المميزة',
      allChannels: 'جميع القنوات',
      liveBadge: 'مباشر',
      watchChannel: 'شاهد البث',
      channelNumber: 'قناة {n}',
      categories: {
        All: 'جميع القنوات',
        News: 'الأخبار',
        Cinema: 'السينما',
        Documentary: 'الوثائقيات',
        Science: 'العلوم',
        Music: 'الموسيقى',
        Kids: 'الأطفال',
      },
      switchChannel: 'تبديل القناة',
      streamUnavailable: 'البث المباشر غير متاح',
      streamUnavailableDesc: 'تعذر تحميل هذا البث حاليًا. تحقق من رابط البث المخصص أو اختر قناة أخرى.',
      retryStream: 'إعادة المحاولة',
      customStreamHint: 'تعيين رابط HLS (.m3u8) أو MP4 مخصص',
    },
    details: {
      playNow: 'تشغيل الآن',
      resumePlay: 'استئناف التشغيل',
      addWatchlist: 'إضافة إلى قائمتي',
      removeWatchlist: 'إزالة من قائمتي',
      cast: 'طاقم التمثيل',
      directors: 'الإخراج',
      quality: 'جودة الفيديو',
      ageRating: 'التصنيف العمري',
      duration: 'المدة',
      releaseYear: 'سنة الإصدار',
      seasonsAndEpisodes: 'المواسم والحلقات',
      season: 'الموسم {n}',
      episode: 'الحلقة {n}',
      relatedTitles: 'أعمال مشابهة',
      customUrlButton: 'رابط بث مخصص',
      customUrlSaved: 'تم حفظ رابط البث المخصص لهذا الملف.',
      minutesUnit: 'دقيقة',
    },
    player: {
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      mute: 'كتم الصوت',
      unmute: 'إلغاء الكتم',
      fullscreen: 'ملء الشاشة',
      exitFullscreen: 'إنهاء ملء الشاشة',
      speed: 'سرعة التشغيل',
      quality: 'الجودة',
      autoQuality: 'تلقائي',
      subtitles: 'الترجمة',
      subtitlesOff: 'إيقاف',
      audio: 'الصوت',
      backToDetails: 'رجوع',
      resumedFrom: 'تم الاستئناف من {time}',
      shortcutsHint: 'مسافة: تشغيل/إيقاف · الأسهم: تقديم/ترجيع · M: كتم · F: ملء الشاشة',
      errorTitle: 'تعذر تشغيل الفيديو',
      errorDesc: 'لم يتمكن المشغل من الوصول إلى مصدر الفيديو. يمكنك إعادة المحاولة أو إدخال رابط MP4 / HLS (.m3u8) مباشر.',
      retry: 'إعادة المحاولة',
      useCustomUrl: 'تشغيل رابط مخصص',
      applyUrl: 'تشغيل الرابط',
      urlPlaceholder: 'https://example.com/stream.m3u8 أو .mp4',
      nextEpisode: 'الحلقة التالية',
    },
    offline: {
      title: 'لا يوجد اتصال بالإنترنت',
      message: 'يبدو أن جهازك غير متصل بالإنترنت حاليًا. يتطلب تشغيل الفيديو والبث المباشر اتصالاً نشطًا.',
      retryBtn: 'إعادة فحص الاتصال',
      checking: 'جارٍ التحقق من الاتصال...',
      stillOffline: 'لا يزال الاتصال مقطوعًا. بانتظار عودة الشبكة.',
      autoRestoreNote: 'سيعود التطبيق تلقائيًا إلى الصفحة السابقة بمجرد استعادة الاتصال.',
    },
    profile: {
      title: 'الملفات الشخصية والإعدادات',
      activeProfile: 'الملف النشط',
      switchProfile: 'تبديل الملف',
      createProfile: 'إضافة ملف',
      editName: 'تعديل الاسم',
      saveName: 'حفظ',
      deleteProfile: 'حذف',
      chooseAvatar: 'أيقونة الملف',
      newProfilePlaceholder: 'اسم الملف الجديد...',
      languageTitle: 'لغة الواجهة',
      languageDesc: 'اختر الإنجليزية أو الفرنسية أو العربية مع دعم كامل للاتجاه من اليمين إلى اليسار.',
      parentalTitle: 'الرقابة الأبوية',
      parentalDesc: 'حدد التصنيف العمري المسموح واحجب التصنيفات غير المناسبة واحمِ الإعدادات برمز PIN.',
      childFriendlyMode: 'ملف مناسب للأطفال',
      maxAgeRating: 'الحد الأقصى للتصنيف العمري',
      restrictedGenres: 'التصنيفات المحجوبة',
      parentalPinLabel: 'قفل رمز الرقابة الأبوية',
      setPin: 'تعيين رمز من 4 أرقام',
      removePin: 'إزالة الرمز',
      pinPlaceholder: '4 أرقام',
      enterPinTitle: 'مطلوب رمز الرقابة الأبوية',
      enterPinDesc: 'أدخل رمز PIN المكون من 4 أرقام للمتابعة.',
      wrongPin: 'رمز PIN غير صحيح. حاول مرة أخرى.',
      unlockBtn: 'فتح القفل',
      cancel: 'إلغاء',
      watchHistoryTitle: 'سجل المشاهدة',
      clearHistory: 'مسح سجل المشاهدة',
      emptyHistory: 'لم تشاهد أي أعمال على هذا الملف الشخصي بعد.',
      removeEntry: 'إزالة',
      savedWatchlistTitle: 'القائمة المحفوظة',
      emptyWatchlist: 'لم تقم بحفظ أي أعمال في قائمتك بعد.',
      customStreamsTitle: 'روابط البث المخصصة',
      customStreamsDesc: 'أضف روابط MP4 أو HLS (.m3u8) الخاصة بك لأي فيلم أو قناة.',
      clearCustomStreams: 'إعادة ضبط الروابط',
      completedLabel: 'مكتمل',
      inProgressLabel: 'قيد المشاهدة',
      cannotDeleteLast: 'يجب أن يبقى ملف شخصي واحد على الأقل على هذا الجهاز.',
    },
    genres: {
      'Sci-Fi': 'خيال علمي',
      Thriller: 'إثارة',
      Drama: 'دراما',
      Documentary: 'وثائقي',
      Mystery: 'غموض',
      Action: 'أكشن',
      Adventure: 'مغامرة',
      Crime: 'جريمة',
      Family: 'عائلي',
      Animation: 'رسوم متحركة',
    },
  },
};
