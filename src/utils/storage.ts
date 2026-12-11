import { AgeRating, LanguageCode, MediaItem, UserProfile, WatchHistoryEntry } from '../types/streaming';

const PROFILES_KEY = 'lumina_stream_profiles_v1';
const ACTIVE_PROFILE_KEY = 'lumina_stream_active_profile_v1';
const LANGUAGE_KEY = 'lumina_stream_language_v1';

const AGE_RATING_ORDER: Record<AgeRating, number> = {
  G: 0,
  PG: 1,
  'PG-13': 2,
  R: 3,
};

export function isRatingAllowed(itemRating: AgeRating, maxRating: AgeRating): boolean {
  return AGE_RATING_ORDER[itemRating] <= AGE_RATING_ORDER[maxRating];
}

export function isMediaRestrictedForProfile(item: MediaItem, profile: UserProfile | null): boolean {
  if (!profile) return false;
  if (!isRatingAllowed(item.ageRating, profile.maxAgeRating)) {
    return true;
  }
  if (profile.restrictedGenres.some((g) => item.genres.includes(g))) {
    return true;
  }
  return false;
}

export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedLanguage(): LanguageCode {
  try {
    const val = localStorage.getItem(LANGUAGE_KEY);
    if (val === 'en' || val === 'fr' || val === 'ar') return val;
    return 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguagePreference(lang: LanguageCode): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function createNewProfile(
  name: string,
  options?: {
    avatarId?: string;
    language?: LanguageCode;
    isChild?: boolean;
  }
): UserProfile {
  const isChild = Boolean(options?.isChild);
  return {
    id: `prof_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    avatarId: options?.avatarId || (isChild ? 'emerald' : 'sapphire'),
    language: options?.language || loadSavedLanguage(),
    isChild,
    maxAgeRating: isChild ? 'PG' : 'R',
    restrictedGenres: isChild ? ['Crime', 'Thriller'] : [],
    parentalPin: null,
    // Strictly empty until user explicitly saves or plays titles
    watchlist: [],
    watchHistory: [],
    searchHistory: [],
    customStreams: {},
    createdAt: new Date().toISOString(),
  };
}

export function upsertWatchHistoryEntry(
  history: WatchHistoryEntry[],
  incoming: WatchHistoryEntry
): WatchHistoryEntry[] {
  const filtered = history.filter((entry) => {
    if (incoming.episodeId) {
      return !(entry.mediaId === incoming.mediaId && entry.episodeId === incoming.episodeId);
    }
    return entry.mediaId !== incoming.mediaId;
  });
  return [incoming, ...filtered];
}
