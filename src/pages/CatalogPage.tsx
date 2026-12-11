import React, { useMemo, useState } from 'react';
import { Bookmark, Info, Play, Search } from 'lucide-react';
import { MediaArtwork } from '../components/MediaArtwork';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { ALL_GENRES, MEDIA_CATALOG } from '../data/catalog';
import { MediaItem } from '../types/streaming';
import { isMediaRestrictedForProfile } from '../utils/storage';

interface CatalogPageProps {
  mode: 'movies' | 'series' | 'watchlist';
}

type CollectionView = 'all' | 'popular' | 'trending' | 'recent';
type SortOption = 'popular' | 'newest' | 'title' | 'duration';

export const CatalogPage: React.FC<CatalogPageProps> = ({ mode }) => {
  const { activeProfile, language, t, navigate, requestParentalUnlock } = useApp();
  const [collectionTab, setCollectionTab] = useState<CollectionView>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [filterText, setFilterText] = useState('');

  const baseItems = useMemo(() => {
    let source: MediaItem[] = [];
    if (mode === 'watchlist') {
      const ids = activeProfile?.watchlist || [];
      source = ids
        .map((id) => MEDIA_CATALOG.find((m) => m.id === id))
        .filter((m): m is MediaItem => Boolean(m));
    } else {
      const targetType = mode === 'movies' ? 'movie' : 'series';
      source = MEDIA_CATALOG.filter((m) => m.type === targetType);
      if (activeProfile?.isChild) {
        source = source.filter((m) => !isMediaRestrictedForProfile(m, activeProfile));
      }
    }
    return source;
  }, [mode, activeProfile]);

  const featuredBanner = useMemo(() => {
    if (mode === 'watchlist' || baseItems.length === 0) return null;
    const allowed = baseItems.filter((m) => !isMediaRestrictedForProfile(m, activeProfile));
    return allowed.find((m) => m.isFeatured) || allowed[0] || baseItems[0];
  }, [mode, baseItems, activeProfile]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    baseItems.forEach((m) => m.genres.forEach((g) => set.add(g)));
    return ALL_GENRES.filter((g) => set.has(g));
  }, [baseItems]);

  const displayedItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const filtered = baseItems.filter((item) => {
      if (collectionTab === 'trending' && !item.isTrending) return false;
      if (selectedGenre !== 'ALL' && !item.genres.includes(selectedGenre)) return false;
      if (q) {
        const hitTitle =
          item.title.en.toLowerCase().includes(q) ||
          item.title.fr.toLowerCase().includes(q) ||
          item.title.ar.toLowerCase().includes(q);
        const hitCast = item.cast.some((c) => c.toLowerCase().includes(q));
        const hitDir = item.directors.some((d) => d.toLowerCase().includes(q));
        if (!hitTitle && !hitCast && !hitDir) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (collectionTab === 'recent' || sortBy === 'newest') {
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      }
      if (sortBy === 'title') {
        return a.title[language].localeCompare(b.title[language]);
      }
      if (sortBy === 'duration') {
        return b.durationMinutes - a.durationMinutes;
      }
      return b.popularityScore - a.popularityScore;
    });
  }, [baseItems, collectionTab, selectedGenre, filterText, sortBy, language]);

  const headerTitle =
    mode === 'movies'
      ? t.catalog.moviesTitle
      : mode === 'series'
        ? t.catalog.seriesTitle
        : t.catalog.watchlistTitle;

  const headerSubtitle =
    mode === 'movies'
      ? t.catalog.moviesSubtitle
      : mode === 'series'
        ? t.catalog.seriesSubtitle
        : t.catalog.watchlistSubtitle;

  const handlePlayBanner = () => {
    if (!featuredBanner) return;
    const go = () => {
      if (featuredBanner.type === 'series' && featuredBanner.seasons?.[0]?.episodes[0]) {
        navigate({
          page: 'player',
          mediaId: featuredBanner.id,
          episodeId: featuredBanner.seasons[0].episodes[0].id,
        });
      } else {
        navigate({ page: 'player', mediaId: featuredBanner.id });
      }
    };
    if (isMediaRestrictedForProfile(featuredBanner, activeProfile)) {
      requestParentalUnlock(go);
    } else {
      go();
    }
  };

  return (
    <div className="flex flex-col gap-7 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{headerTitle}</h1>
        <p className="text-sm text-slate-400 mt-1">{headerSubtitle}</p>
      </div>

      {/* Featured Movies / Series Spotlight Banner */}
      {featuredBanner && (
        <section className="relative rounded-3xl overflow-hidden border border-slate-800/80 min-h-[280px] sm:min-h-[340px] flex items-end">
          <div className="absolute inset-0">
            <MediaArtwork
              item={featuredBanner}
              variant="backdrop"
              title={featuredBanner.title[language]}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/65 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070A12]/90 via-[#070A12]/40 to-transparent rtl:bg-gradient-to-l" />
          </div>

          <div className="relative z-10 p-6 sm:p-8 max-w-2xl flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-300">
              <span>{featuredBanner.year}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredBanner.ageRating}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredBanner.quality}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredBanner.genres.map((g) => t.genres[g] || g).join(' / ')}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
              {featuredBanner.title[language]}
            </h2>
            <p className="text-sm text-slate-300 line-clamp-2">
              {featuredBanner.description[language]}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                data-tv-focusable="true"
                data-tv-autofocus="true"
                onClick={handlePlayBanner}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white text-sm font-semibold flex items-center gap-2 min-h-[42px]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.home.playNow}</span>
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => navigate({ page: 'details', mediaId: featuredBanner.id })}
                className="px-5 py-2.5 rounded-xl glass-button text-slate-200 text-sm font-medium flex items-center gap-2 min-h-[42px]"
              >
                <Info className="w-4 h-4" />
                <span>{t.home.moreInfo}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Watchlist Empty State (strictly empty when user hasn't saved anything) */}
      {mode === 'watchlist' && baseItems.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 flex flex-col items-center text-center max-w-lg mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center text-[#60A5FA] mb-4">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-semibold text-white mb-2">
            {t.home.emptyWatchlistTitle}
          </h2>
          <p className="text-sm text-slate-400 mb-6">{t.home.emptyWatchlistDesc}</p>
          <button
            type="button"
            data-tv-focusable="true"
            data-tv-autofocus="true"
            onClick={() => navigate({ page: 'home' })}
            className="px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white transition-colors"
          >
            {t.home.browseCatalog}
          </button>
        </div>
      ) : (
        <>
          {/* Filter, Collection Tabs, Search & Sort Controls */}
          <div className="flex flex-col gap-4">
            {mode !== 'watchlist' && (
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: 'all', label: t.search.allCategories },
                    { key: 'popular', label: t.catalog.sortPopular },
                    { key: 'trending', label: t.home.trending },
                    { key: 'recent', label: t.home.recentlyAdded },
                  ] as Array<{ key: CollectionView; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => setCollectionTab(tab.key)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors min-h-[40px] ${
                      collectionTab === tab.key
                        ? 'bg-[#2563EB] text-white'
                        : 'glass-button text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  data-tv-focusable="true"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder={t.catalog.filterPlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl glass-panel text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#3B82F6] min-h-[42px]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  data-tv-focusable="true"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl glass-panel text-xs font-medium text-slate-200 focus:outline-none focus:border-[#3B82F6] min-h-[42px]"
                >
                  <option value="ALL" className="bg-[#0B101E]">
                    {t.catalog.allGenres}
                  </option>
                  {availableGenres.map((genre) => (
                    <option key={genre} value={genre} className="bg-[#0B101E]">
                      {t.genres[genre] || genre}
                    </option>
                  ))}
                </select>

                <select
                  data-tv-focusable="true"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3.5 py-2.5 rounded-xl glass-panel text-xs font-medium text-slate-200 focus:outline-none focus:border-[#3B82F6] min-h-[42px]"
                >
                  <option value="popular" className="bg-[#0B101E]">
                    {t.catalog.sortPopular}
                  </option>
                  <option value="newest" className="bg-[#0B101E]">
                    {t.catalog.sortNewest}
                  </option>
                  <option value="title" className="bg-[#0B101E]">
                    {t.catalog.sortTitle}
                  </option>
                  <option value="duration" className="bg-[#0B101E]">
                    {t.catalog.sortDuration}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {displayedItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
              {displayedItems.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center max-w-md mx-auto my-6">
              <h2 className="font-display text-lg font-semibold text-white mb-2">
                {t.catalog.noMatchesTitle}
              </h2>
              <p className="text-sm text-slate-400 mb-5">{t.catalog.noMatchesDesc}</p>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => {
                  setCollectionTab('all');
                  setSelectedGenre('ALL');
                  setFilterText('');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white"
              >
                {t.catalog.resetFilters}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
