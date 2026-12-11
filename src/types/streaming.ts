export type LanguageCode = 'en' | 'fr' | 'ar';

export type AgeRating = 'G' | 'PG' | 'PG-13' | 'R';

export type MediaType = 'movie' | 'series';

export type DeviceMode = 'desktop' | 'mobile' | 'tablet' | 'tv';

export type AppPage =
  | 'splash'
  | 'enter-name'
  | 'home'
  | 'search'
  | 'live-tv'
  | 'series'
  | 'movies'
  | 'watchlist'
  | 'details'
  | 'player'
  | 'live-player'
  | 'profile';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export interface SubtitleTrack {
  lang: LanguageCode;
  label: string;
  cues: Array<{ start: number; end: number; text: string }>;
}

export interface AudioTrackOption {
  id: string;
  lang: string;
  label: string;
}

export interface Episode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: LocalizedText;
  description: LocalizedText;
  durationMinutes: number;
  streamUrl: string;
  thumbnailGradient: string;
  thumbnailAsset?: string;
}

export interface Season {
  seasonNumber: number;
  title: LocalizedText;
  episodes: Episode[];
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: LocalizedText;
  description: LocalizedText;
  year: number;
  genres: string[];
  durationMinutes: number;
  ageRating: AgeRating;
  cast: string[];
  directors: string[];
  quality: '4K HDR' | '1080p HD' | '4K Dolby Vision';
  posterAsset?: string;
  backdropAsset?: string;
  posterTheme: {
    from: string;
    via: string;
    to: string;
    accent: string;
    motif: 'orbital' | 'noir' | 'abyss' | 'alpine' | 'horizon' | 'prism' | 'dune' | 'pulse';
  };
  streamUrl: string;
  subtitles: SubtitleTrack[];
  audioTracks: AudioTrackOption[];
  seasons?: Season[];
  popularityScore: number;
  addedAt: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  isRecommended?: boolean;
}

export interface LiveChannel {
  id: string;
  number: string;
  name: LocalizedText;
  category: 'News' | 'Cinema' | 'Documentary' | 'Science' | 'Music' | 'Kids';
  description: LocalizedText;
  programTitle: LocalizedText;
  logoTheme: {
    bg: string;
    accent: string;
    code: string;
  };
  streamUrl: string;
  isFeatured: boolean;
  ageRating: AgeRating;
}

export interface WatchHistoryEntry {
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  progressSeconds: number;
  durationSeconds: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  language: LanguageCode;
  isChild: boolean;
  maxAgeRating: AgeRating;
  restrictedGenres: string[];
  parentalPin: string | null;
  watchlist: string[];
  watchHistory: WatchHistoryEntry[];
  searchHistory: string[];
  customStreams: Record<string, string>;
  createdAt: string;
}

export interface AppRouteState {
  page: AppPage;
  mediaId?: string;
  episodeId?: string;
  channelId?: string;
}
