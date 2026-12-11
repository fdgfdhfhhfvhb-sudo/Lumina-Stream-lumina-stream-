import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import {
  AgeRating,
  AppPage,
  AppRouteState,
  DeviceMode,
  LanguageCode,
  UserProfile,
  WatchHistoryEntry,
} from '../types/streaming';
import {
  detectDeviceMode,
  detectIsMobileOrTablet,
  isSmartTvRemoteKey,
  isTvBackKey,
  isTvSelectKey,
} from '../utils/deviceDetection';
import {
  createNewProfile,
  loadActiveProfileId,
  loadProfiles,
  loadSavedLanguage,
  saveActiveProfileId,
  saveLanguagePreference,
  saveProfiles,
  upsertWatchHistoryEntry,
} from '../utils/storage';

interface AppContextValue {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  route: AppRouteState;
  deviceMode: DeviceMode;
  isTvMode: boolean;
  isOnline: boolean;
  language: LanguageCode;
  isRtl: boolean;
  t: TranslationDictionary;
  navigate: (next: AppRouteState) => void;
  goBack: () => void;
  createProfile: (name: string, options?: { avatarId?: string; isChild?: boolean }) => UserProfile;
  switchProfile: (profileId: string) => void;
  renameProfile: (profileId: string, newName: string) => void;
  updateProfileAvatar: (profileId: string, avatarId: string) => void;
  deleteProfile: (profileId: string) => boolean;
  setLanguage: (lang: LanguageCode) => void;
  toggleWatchlist: (mediaId: string) => void;
  isInWatchlist: (mediaId: string) => boolean;
  recordWatchProgress: (entry: WatchHistoryEntry) => void;
  removeWatchHistoryEntry: (mediaId: string, episodeId?: string) => void;
  clearWatchHistory: () => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  setCustomStreamUrl: (targetId: string, url: string) => void;
  clearAllCustomStreams: () => void;
  updateParentalSettings: (settings: {
    isChild?: boolean;
    maxAgeRating?: AgeRating;
    restrictedGenres?: string[];
    parentalPin?: string | null;
  }) => void;
  verifyConnectivity: () => Promise<boolean>;
  pinPromptState: {
    open: boolean;
    onSuccess: (() => void) | null;
  };
  requestParentalUnlock: (onSuccess: () => void) => void;
  closePinPrompt: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    const stored = loadActiveProfileId();
    const loaded = loadProfiles();
    if (stored && loaded.some((p) => p.id === stored)) return stored;
    return loaded.length > 0 ? loaded[0].id : null;
  });

  const [route, setRoute] = useState<AppRouteState>({ page: 'splash' });
  const routeHistoryRef = useRef<AppRouteState[]>([]);
  const [remoteDetected, setRemoteDetected] = useState(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(() => detectDeviceMode(false));
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [fallbackLanguage, setFallbackLanguage] = useState<LanguageCode>(() => loadSavedLanguage());
  const [pinPromptState, setPinPromptState] = useState<{
    open: boolean;
    onSuccess: (() => void) | null;
  }>({ open: false, onSuccess: null });

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || null,
    [profiles, activeProfileId]
  );

  const language: LanguageCode = activeProfile?.language || fallbackLanguage;
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];
  const isTvMode = deviceMode === 'tv';

  // Persist profiles and active profile ID
  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  // Synchronize HTML dir, lang, and Smart TV body class
  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.dir = isRtl ? 'rtl' : 'ltr';
    if (isTvMode) {
      html.classList.add('tv-mode');
    } else {
      html.classList.remove('tv-mode');
    }
  }, [language, isRtl, isTvMode]);

  // Responsive viewport + Smart TV detection
  useEffect(() => {
    const updateMode = () => {
      setDeviceMode(detectDeviceMode(remoteDetected));
    };
    updateMode();
    window.addEventListener('resize', updateMode);
    return () => window.removeEventListener('resize', updateMode);
  }, [remoteDetected]);

  // Real online/offline connectivity tracking (never shown unless truly offline)
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navigate = useCallback((next: AppRouteState) => {
    setRoute((prev) => {
      if (prev.page !== 'splash' && prev.page !== 'enter-name') {
        routeHistoryRef.current = [...routeHistoryRef.current.slice(-24), prev];
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goBack = useCallback(() => {
    const prev = routeHistoryRef.current.pop();
    if (prev) {
      setRoute(prev);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    setRoute({ page: activeProfile ? 'home' : 'enter-name' });
  }, [activeProfile]);

  // Helper to collect visible TV-focusable elements within the active modal (if any) or document
  const getTvFocusContext = useCallback((): { scope: ParentNode; focusables: HTMLElement[] } => {
    const modals = Array.from(document.querySelectorAll<HTMLElement>('[data-tv-modal="true"]')).filter(
      (el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed'
    );
    const scope: ParentNode = modals.length > 0 ? modals[modals.length - 1] : document;
    const focusables = Array.from(
      scope.querySelectorAll<HTMLElement>('[data-tv-focusable="true"]')
    ).filter((el) => {
      if ((el as HTMLButtonElement).disabled) return false;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    return { scope, focusables };
  }, []);

  // Auto-focus primary Smart TV target when route or modal state changes (TV mode only)
  useEffect(() => {
    if (!isTvMode) return;
    const frame = window.requestAnimationFrame(() => {
      const { scope, focusables } = getTvFocusContext();
      if (focusables.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      if (active && focusables.includes(active)) return;

      const preferred =
        (scope.querySelector<HTMLElement>('[data-tv-autofocus="true"]') ??
          scope.querySelector<HTMLElement>('main [data-tv-focusable="true"]') ??
          focusables[0]) || null;

      if (preferred && focusables.includes(preferred)) {
        preferred.focus({ preventScroll: true });
      } else {
        focusables[0].focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    isTvMode,
    route.page,
    route.mediaId,
    route.episodeId,
    route.channelId,
    pinPromptState.open,
    isOnline,
    getTvFocusContext,
  ]);

  // Detect physical Smart TV remote keys & handle 10-foot D-pad navigation (never on mobile/tablet)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (detectIsMobileOrTablet()) return;

      if (isSmartTvRemoteKey(e.key, e.keyCode)) {
        setRemoteDetected(true);
      }

      if (!isTvMode || e.defaultPrevented) return;

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName;
      const inputType = tagName === 'INPUT' ? (target as HTMLInputElement).type : '';
      const isTextEntry =
        tagName === 'TEXTAREA' ||
        (tagName === 'INPUT' &&
          inputType !== 'checkbox' &&
          inputType !== 'radio' &&
          inputType !== 'range' &&
          inputType !== 'button' &&
          inputType !== 'submit');
      const isRangeInput = tagName === 'INPUT' && inputType === 'range';
      const isSelectInput = tagName === 'SELECT';

      if (isTvBackKey(e.key, e.keyCode) || (e.key === 'Backspace' && !isTextEntry)) {
        e.preventDefault();
        goBack();
        return;
      }

      // Support Android TV / Fire TV DPAD_CENTER / Select keys
      if (isTvSelectKey(e.key, e.keyCode) && !isTextEntry) {
        const active = document.activeElement as HTMLElement | null;
        if (active && active.getAttribute('data-tv-focusable') === 'true') {
          e.preventDefault();
          active.click();
          return;
        }
      }

      // Inside text input: allow left/right caret movement, let Up/Down move to adjacent UI
      if (isTextEntry && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      // Inside range slider: allow left/right scrubbing, let Up/Down move off slider
      if (isRangeInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      // Inside select dropdown: allow Up/Down option selection
      if (isSelectInput && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const { scope, focusables } = getTvFocusContext();
        if (focusables.length === 0) return;

        const currentEl = document.activeElement as HTMLElement | null;
        const currentIndex = currentEl ? focusables.indexOf(currentEl) : -1;

        if (currentIndex === -1) {
          e.preventDefault();
          const initial =
            scope.querySelector<HTMLElement>('[data-tv-autofocus="true"]') || focusables[0];
          const targetEl = focusables.includes(initial) ? initial : focusables[0];
          targetEl.focus({ preventScroll: true });
          targetEl.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
          return;
        }

        const currentRect = focusables[currentIndex].getBoundingClientRect();
        const cx = currentRect.left + currentRect.width / 2;
        const cy = currentRect.top + currentRect.height / 2;

        let bestEl: HTMLElement | null = null;
        let bestScore = Infinity;

        for (const candidate of focusables) {
          if (candidate === focusables[currentIndex]) continue;
          const rect = candidate.getBoundingClientRect();
          const tx = rect.left + rect.width / 2;
          const ty = rect.top + rect.height / 2;
          const dx = tx - cx;
          const dy = ty - cy;

          const valid =
            (e.key === 'ArrowRight' && dx > 8) ||
            (e.key === 'ArrowLeft' && dx < -8) ||
            (e.key === 'ArrowDown' && dy > 8) ||
            (e.key === 'ArrowUp' && dy < -8);

          if (!valid) continue;

          const isHorizontal = e.key === 'ArrowRight' || e.key === 'ArrowLeft';
          const primaryDist = isHorizontal ? Math.abs(dx) : Math.abs(dy);
          const crossDist = isHorizontal ? Math.abs(dy) : Math.abs(dx);
          const crossWeight = isHorizontal ? 2.6 : 1.6;

          const score = primaryDist + crossDist * crossWeight;
          if (score < bestScore) {
            bestScore = score;
            bestEl = candidate;
          }
        }

        if (bestEl) {
          e.preventDefault();
          bestEl.focus({ preventScroll: true });
          bestEl.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTvMode, goBack, getTvFocusContext]);

  // Splash auto-navigation: always flows smoothly to Enter Your Name on first visit,
  // or directly to Home if the user already created a profile previously.
  useEffect(() => {
    if (route.page !== 'splash') return;
    const timer = window.setTimeout(() => {
      if (profiles.length === 0 || !activeProfileId) {
        setRoute({ page: 'enter-name' });
      } else {
        setRoute({ page: 'home' });
      }
    }, 1450);
    return () => window.clearTimeout(timer);
  }, [route.page, profiles.length, activeProfileId]);

  const updateActiveProfile = useCallback(
    (updater: (profile: UserProfile) => UserProfile) => {
      if (!activeProfileId) return;
      setProfiles((prev) =>
        prev.map((p) => (p.id === activeProfileId ? updater(p) : p))
      );
    },
    [activeProfileId]
  );

  const createProfile = useCallback(
    (name: string, options?: { avatarId?: string; isChild?: boolean }) => {
      const profile = createNewProfile(name, {
        avatarId: options?.avatarId,
        language,
        isChild: options?.isChild,
      });
      setProfiles((prev) => [...prev, profile]);
      setActiveProfileId(profile.id);
      return profile;
    },
    [language]
  );

  const switchProfile = useCallback((profileId: string) => {
    setActiveProfileId(profileId);
  }, []);

  const renameProfile = useCallback((profileId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, name: trimmed } : p))
    );
  }, []);

  const updateProfileAvatar = useCallback((profileId: string, avatarId: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, avatarId } : p))
    );
  }, []);

  const deleteProfile = useCallback(
    (profileId: string): boolean => {
      if (profiles.length <= 1) return false;
      const nextList = profiles.filter((p) => p.id !== profileId);
      setProfiles(nextList);
      if (activeProfileId === profileId && nextList.length > 0) {
        setActiveProfileId(nextList[0].id);
      }
      return true;
    },
    [profiles, activeProfileId]
  );

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setFallbackLanguage(lang);
      saveLanguagePreference(lang);
      if (activeProfileId) {
        updateActiveProfile((p) => ({ ...p, language: lang }));
      }
    },
    [activeProfileId, updateActiveProfile]
  );

  const toggleWatchlist = useCallback(
    (mediaId: string) => {
      updateActiveProfile((p) => {
        const exists = p.watchlist.includes(mediaId);
        return {
          ...p,
          watchlist: exists
            ? p.watchlist.filter((id) => id !== mediaId)
            : [mediaId, ...p.watchlist],
        };
      });
    },
    [updateActiveProfile]
  );

  const isInWatchlist = useCallback(
    (mediaId: string) => Boolean(activeProfile?.watchlist.includes(mediaId)),
    [activeProfile]
  );

  const recordWatchProgress = useCallback(
    (entry: WatchHistoryEntry) => {
      updateActiveProfile((p) => ({
        ...p,
        watchHistory: upsertWatchHistoryEntry(p.watchHistory, entry),
      }));
    },
    [updateActiveProfile]
  );

  const removeWatchHistoryEntry = useCallback(
    (mediaId: string, episodeId?: string) => {
      updateActiveProfile((p) => ({
        ...p,
        watchHistory: p.watchHistory.filter((entry) => {
          if (episodeId) {
            return !(entry.mediaId === mediaId && entry.episodeId === episodeId);
          }
          return entry.mediaId !== mediaId;
        }),
      }));
    },
    [updateActiveProfile]
  );

  const clearWatchHistory = useCallback(() => {
    updateActiveProfile((p) => ({ ...p, watchHistory: [] }));
  }, [updateActiveProfile]);

  const addSearchHistory = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      updateActiveProfile((p) => {
        const deduped = p.searchHistory.filter(
          (item) => item.toLowerCase() !== trimmed.toLowerCase()
        );
        return {
          ...p,
          searchHistory: [trimmed, ...deduped].slice(0, 12),
        };
      });
    },
    [updateActiveProfile]
  );

  const clearSearchHistory = useCallback(() => {
    updateActiveProfile((p) => ({ ...p, searchHistory: [] }));
  }, [updateActiveProfile]);

  const setCustomStreamUrl = useCallback(
    (targetId: string, url: string) => {
      const cleaned = url.trim();
      updateActiveProfile((p) => {
        const next = { ...p.customStreams };
        if (!cleaned) {
          delete next[targetId];
        } else {
          next[targetId] = cleaned;
        }
        return { ...p, customStreams: next };
      });
    },
    [updateActiveProfile]
  );

  const clearAllCustomStreams = useCallback(() => {
    updateActiveProfile((p) => ({ ...p, customStreams: {} }));
  }, [updateActiveProfile]);

  const updateParentalSettings = useCallback(
    (settings: {
      isChild?: boolean;
      maxAgeRating?: AgeRating;
      restrictedGenres?: string[];
      parentalPin?: string | null;
    }) => {
      updateActiveProfile((p) => ({
        ...p,
        ...(settings.isChild !== undefined ? { isChild: settings.isChild } : {}),
        ...(settings.maxAgeRating !== undefined ? { maxAgeRating: settings.maxAgeRating } : {}),
        ...(settings.restrictedGenres !== undefined
          ? { restrictedGenres: settings.restrictedGenres }
          : {}),
        ...(settings.parentalPin !== undefined ? { parentalPin: settings.parentalPin } : {}),
      }));
    },
    [updateActiveProfile]
  );

  const verifyConnectivity = useCallback(async (): Promise<boolean> => {
    if (!navigator.onLine) {
      setIsOnline(false);
      return false;
    }
    try {
      const res = await fetch(window.location.origin, { method: 'HEAD', cache: 'no-store' });
      const online = res.ok || navigator.onLine;
      setIsOnline(online);
      return online;
    } catch {
      const online = navigator.onLine;
      setIsOnline(online);
      return online;
    }
  }, []);

  const requestParentalUnlock = useCallback(
    (onSuccess: () => void) => {
      if (!activeProfile?.parentalPin) {
        onSuccess();
        return;
      }
      setPinPromptState({ open: true, onSuccess });
    },
    [activeProfile?.parentalPin]
  );

  const closePinPrompt = useCallback(() => {
    setPinPromptState({ open: false, onSuccess: null });
  }, []);

  const value: AppContextValue = {
    profiles,
    activeProfile,
    route,
    deviceMode,
    isTvMode,
    isOnline,
    language,
    isRtl,
    t,
    navigate,
    goBack,
    createProfile,
    switchProfile,
    renameProfile,
    updateProfileAvatar,
    deleteProfile,
    setLanguage,
    toggleWatchlist,
    isInWatchlist,
    recordWatchProgress,
    removeWatchHistoryEntry,
    clearWatchHistory,
    addSearchHistory,
    clearSearchHistory,
    setCustomStreamUrl,
    clearAllCustomStreams,
    updateParentalSettings,
    verifyConnectivity,
    pinPromptState,
    requestParentalUnlock,
    closePinPrompt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function isTabRoute(page: AppPage): boolean {
  return (
    page === 'home' ||
    page === 'search' ||
    page === 'live-tv' ||
    page === 'series' ||
    page === 'movies' ||
    page === 'watchlist' ||
    page === 'profile'
  );
}
