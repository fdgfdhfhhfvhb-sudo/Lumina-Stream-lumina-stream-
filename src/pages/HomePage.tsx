import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Info,
  Play,
  Radio,
  Tv,
} from 'lucide-react';
import { MediaArtwork } from '../components/MediaArtwork';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { MEDIA_CATALOG } from '../data/catalog';
import { MediaItem, WatchHistoryEntry } from '../types/streaming';
import { isMediaRestrictedForProfile } from '../utils/storage';

interface CarouselRowProps {
  title: string;
  items: MediaItem[];
  historyMap?: Record<string, WatchHistoryEntry>;
  onSeeAll?: () => void;
}

const CarouselRow: React.FC<CarouselRowProps> = ({ title, items, historyMap, onSeeAll }) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (dir: 'prev' | 'next') => {
    if (!scrollRef.current) return;
    const delta = dir === 'next' ? 460 : -460;
    scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg sm:text-xl font-semibold text-white">{title}</h2>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByAmount('prev')}
            className="hidden sm:flex w-8 h-8 rounded-lg glass-button items-center justify-center text-slate-300 hover:text-white"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('next')}
            className="hidden sm:flex w-8 h-8 rounded-lg glass-button items-center justify-center text-slate-300 hover:text-white"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
          {onSeeAll && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={onSeeAll}
              className="text-xs font-medium text-[#60A5FA] hover:text-white transition-colors px-2.5 py-1.5 rounded-lg whitespace-nowrap"
            >
              →
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex items-stretch gap-4 overflow-x-auto no-scrollbar px-2 py-2.5 -mx-2"
      >
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            layout="carousel"
            progressEntry={historyMap?.[item.id]}
          />
        ))}
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const {
    activeProfile,
    language,
    t,
    navigate,
    toggleWatchlist,
    isInWatchlist,
    requestParentalUnlock,
  } = useApp();

  // Strictly respect parental restrictions when picking hero banners
  const allowedFeatured = useMemo(() => {
    const featured = MEDIA_CATALOG.filter(
      (item) => item.isFeatured && !isMediaRestrictedForProfile(item, activeProfile)
    );
    if (featured.length > 0) return featured;
    return MEDIA_CATALOG.filter((item) => !isMediaRestrictedForProfile(item, activeProfile));
  }, [activeProfile]);

  const [heroIndex, setHeroIndex] = useState(0);
  const heroItem = allowedFeatured[heroIndex % Math.max(1, allowedFeatured.length)] || MEDIA_CATALOG[0];
  const heroSaved = isInWatchlist(heroItem.id);

  // Strictly real Continue Watching from activeProfile.watchHistory (empty if user hasn't started watching)
  const continueWatchingItems = useMemo(() => {
    if (!activeProfile) return { items: [] as MediaItem[], map: {} as Record<string, WatchHistoryEntry> };
    const activeEntries = activeProfile.watchHistory.filter(
      (entry) => !entry.completed && entry.progressSeconds > 0
    );
    const map: Record<string, WatchHistoryEntry> = {};
    const items: MediaItem[] = [];
    for (const entry of activeEntries) {
      if (map[entry.mediaId]) continue;
      const found = MEDIA_CATALOG.find((m) => m.id === entry.mediaId);
      if (found) {
        map[entry.mediaId] = entry;
        items.push(found);
      }
    }
    return { items, map };
  }, [activeProfile]);

  // Strictly real My Watchlist from activeProfile.watchlist (empty if user hasn't saved anything)
  const watchlistItems = useMemo(() => {
    if (!activeProfile) return [];
    return activeProfile.watchlist
      .map((id) => MEDIA_CATALOG.find((m) => m.id === id))
      .filter((m): m is MediaItem => Boolean(m));
  }, [activeProfile]);

  const visibleCatalog = useMemo(() => {
    if (!activeProfile?.isChild) return MEDIA_CATALOG;
    return MEDIA_CATALOG.filter((m) => !isMediaRestrictedForProfile(m, activeProfile));
  }, [activeProfile]);

  const featuredList = useMemo(
    () => visibleCatalog.filter((m) => m.isFeatured || m.popularityScore >= 90),
    [visibleCatalog]
  );
  const trendingList = useMemo(
    () => visibleCatalog.filter((m) => m.isTrending),
    [visibleCatalog]
  );
  const popularMovies = useMemo(
    () =>
      visibleCatalog
        .filter((m) => m.type === 'movie')
        .sort((a, b) => b.popularityScore - a.popularityScore),
    [visibleCatalog]
  );
  const popularSeries = useMemo(
    () =>
      visibleCatalog
        .filter((m) => m.type === 'series')
        .sort((a, b) => b.popularityScore - a.popularityScore),
    [visibleCatalog]
  );
  const recentlyAdded = useMemo(
    () =>
      [...visibleCatalog].sort(
        (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
      ),
    [visibleCatalog]
  );
  const recommendedList = useMemo(
    () => visibleCatalog.filter((m) => m.isRecommended),
    [visibleCatalog]
  );

  const handlePlayHero = () => {
    const startPlay = () => {
      if (heroItem.type === 'series' && heroItem.seasons?.[0]?.episodes[0]) {
        navigate({
          page: 'player',
          mediaId: heroItem.id,
          episodeId: heroItem.seasons[0].episodes[0].id,
        });
      } else {
        navigate({ page: 'player', mediaId: heroItem.id });
      }
    };
    if (isMediaRestrictedForProfile(heroItem, activeProfile)) {
      requestParentalUnlock(startPlay);
    } else {
      startPlay();
    }
  };

  return (
    <div className="flex flex-col gap-9 pb-8">
      {/* Personalized Greeting + Quick Section Shortcuts */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.home.greeting.replace('{name}', activeProfile?.name || '')}
          </h1>
          <p className="text-sm text-slate-400 mt-1">{t.home.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => navigate({ page: 'movies' })}
            className="glass-button px-4 py-2 rounded-xl text-xs font-medium text-slate-200 flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Film className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>{t.nav.movies}</span>
          </button>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => navigate({ page: 'series' })}
            className="glass-button px-4 py-2 rounded-xl text-xs font-medium text-slate-200 flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Tv className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>{t.nav.series}</span>
          </button>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => navigate({ page: 'live-tv' })}
            className="glass-button px-4 py-2 rounded-xl text-xs font-medium text-slate-200 flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Radio className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>{t.nav.liveTv}</span>
          </button>
        </div>
      </div>

      {/* Featured Cinematic Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-800/80 min-h-[360px] sm:min-h-[440px] flex items-end">
        <div className="absolute inset-0">
          <MediaArtwork
            item={heroItem}
            variant="backdrop"
            title={heroItem.title[language]}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/65 to-[#070A12]/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070A12]/90 via-[#070A12]/40 to-transparent rtl:bg-gradient-to-l" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 max-w-2xl flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-300">
            <span className="text-[#60A5FA] font-semibold uppercase tracking-wider">
              {heroItem.type === 'series' ? t.catalog.seriesType : t.catalog.movieType}
            </span>
            <span aria-hidden="true">·</span>
            <span>{heroItem.year}</span>
            <span aria-hidden="true">·</span>
            <span>{heroItem.ageRating}</span>
            <span aria-hidden="true">·</span>
            <span>{heroItem.quality}</span>
            <span aria-hidden="true">·</span>
            <span>{heroItem.genres.map((g) => t.genres[g] || g).join(' / ')}</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.08]">
            {heroItem.title[language]}
          </h2>

          <p className="text-sm sm:text-base text-slate-300 line-clamp-3 leading-relaxed">
            {heroItem.description[language]}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-tv-focusable="true"
              data-tv-autofocus="true"
              onClick={handlePlayHero}
              className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-semibold text-sm flex items-center gap-2 transition-colors shadow-lg shadow-blue-950/60 min-h-[44px] whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.home.playNow}</span>
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => toggleWatchlist(heroItem.id)}
              className="px-5 py-3 rounded-xl glass-button text-white font-medium text-sm flex items-center gap-2 min-h-[44px] whitespace-nowrap"
            >
              {heroSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-[#60A5FA]" />
                  <span>{t.home.inWatchlist}</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>{t.home.addWatchlist}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => navigate({ page: 'details', mediaId: heroItem.id })}
              className="px-5 py-3 rounded-xl glass-button text-slate-200 font-medium text-sm flex items-center gap-2 min-h-[44px] whitespace-nowrap"
            >
              <Info className="w-4 h-4" />
              <span>{t.home.moreInfo}</span>
            </button>
          </div>
        </div>

        {/* Hero switcher controls if multiple featured titles are allowed */}
        {allowedFeatured.length > 1 && (
          <div className="absolute bottom-6 end-6 z-10 hidden sm:flex items-center gap-2">
            {allowedFeatured.slice(0, 4).map((f, idx) => (
              <button
                key={f.id}
                type="button"
                data-tv-focusable="true"
                onClick={() => setHeroIndex(idx)}
                aria-label={f.title[language]}
                className={`h-2 rounded-full transition-all ${
                  idx === heroIndex % allowedFeatured.length
                    ? 'w-8 bg-[#3B82F6]'
                    : 'w-2.5 bg-slate-500/60 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Continue Watching — Strictly empty unless user actually started watching something */}
      {continueWatchingItems.items.length > 0 ? (
        <CarouselRow
          title={t.home.continueWatching}
          items={continueWatchingItems.items}
          historyMap={continueWatchingItems.map}
        />
      ) : (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            {t.home.continueWatching}
          </h2>
          <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-center text-[#60A5FA] shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  {t.home.emptyContinueTitle}
                </h3>
                <p className="text-sm text-slate-400 mt-0.5 max-w-xl">
                  {t.home.emptyContinueDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => navigate({ page: 'movies' })}
              className="px-4 py-2.5 rounded-xl glass-button text-xs font-medium text-white whitespace-nowrap shrink-0 self-start sm:self-center min-h-[40px]"
            >
              {t.home.exploreMovies}
            </button>
          </div>
        </section>
      )}

      {/* My Watchlist — Strictly empty unless user explicitly saved a title */}
      {watchlistItems.length > 0 ? (
        <CarouselRow
          title={t.home.myWatchlist}
          items={watchlistItems}
          onSeeAll={() => navigate({ page: 'watchlist' })}
        />
      ) : (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            {t.home.myWatchlist}
          </h2>
          <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-center text-[#60A5FA] shrink-0">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  {t.home.emptyWatchlistTitle}
                </h3>
                <p className="text-sm text-slate-400 mt-0.5 max-w-xl">
                  {t.home.emptyWatchlistDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => navigate({ page: 'search' })}
              className="px-4 py-2.5 rounded-xl glass-button text-xs font-medium text-white whitespace-nowrap shrink-0 self-start sm:self-center min-h-[40px]"
            >
              {t.home.browseCatalog}
            </button>
          </div>
        </section>
      )}

      {/* Curated Horizontal Carousels */}
      <CarouselRow title={t.home.featured} items={featuredList} />
      <CarouselRow title={t.home.trending} items={trendingList} />
      <CarouselRow
        title={t.home.popularMovies}
        items={popularMovies}
        onSeeAll={() => navigate({ page: 'movies' })}
      />
      <CarouselRow
        title={t.home.popularSeries}
        items={popularSeries}
        onSeeAll={() => navigate({ page: 'series' })}
      />
      <CarouselRow title={t.home.recentlyAdded} items={recentlyAdded} />
      <CarouselRow title={t.home.recommended} items={recommendedList} />
    </div>
  );
};
