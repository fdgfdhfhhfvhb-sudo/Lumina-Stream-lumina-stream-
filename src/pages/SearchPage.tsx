import React, { useMemo, useState } from 'react';
import { Clock, Search as SearchIcon, Trash2, X } from 'lucide-react';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { ALL_GENRES, MEDIA_CATALOG } from '../data/catalog';
import { isMediaRestrictedForProfile } from '../utils/storage';

type SortOption = 'popular' | 'newest' | 'title';
type CategoryFilter = 'all' | 'movie' | 'series';

export const SearchPage: React.FC = () => {
  const { activeProfile, language, t, addSearchHistory, clearSearchHistory } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const suggestions = useMemo(() => {
    const visible = activeProfile?.isChild
      ? MEDIA_CATALOG.filter((m) => !isMediaRestrictedForProfile(m, activeProfile))
      : MEDIA_CATALOG;
    return [
      visible[0]?.title[language],
      t.genres['Sci-Fi'],
      t.genres['Documentary'],
      'Elena Vance',
      'Claire Moreau',
    ].filter((v): v is string => Boolean(v));
  }, [activeProfile, language, t.genres]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = activeProfile?.isChild
      ? MEDIA_CATALOG.filter((m) => !isMediaRestrictedForProfile(m, activeProfile))
      : MEDIA_CATALOG;

    const matched = base.filter((item) => {
      if (category !== 'all' && item.type !== category) return false;
      if (selectedGenre !== 'ALL' && !item.genres.includes(selectedGenre)) return false;

      if (!q) return true;
      const inTitle =
        item.title.en.toLowerCase().includes(q) ||
        item.title.fr.toLowerCase().includes(q) ||
        item.title.ar.toLowerCase().includes(q);
      const inGenre = item.genres.some(
        (g) =>
          g.toLowerCase().includes(q) ||
          (t.genres[g] && t.genres[g].toLowerCase().includes(q))
      );
      const inCast = item.cast.some((c) => c.toLowerCase().includes(q));
      const inDirector = item.directors.some((d) => d.toLowerCase().includes(q));

      return inTitle || inGenre || inCast || inDirector;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'newest') {
        return b.year - a.year || new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      }
      if (sortBy === 'title') {
        return a.title[language].localeCompare(b.title[language]);
      }
      return b.popularityScore - a.popularityScore;
    });
  }, [query, category, selectedGenre, sortBy, activeProfile, language, t.genres]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      addSearchHistory(query.trim());
    }
  };

  const applySuggestion = (term: string) => {
    setQuery(term);
    addSearchHistory(term);
  };

  const searchHistory = activeProfile?.searchHistory || [];

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {t.search.title}
        </h1>
      </div>

      {/* Glassmorphism Search Input */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <SearchIcon className="w-5 h-5 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          data-tv-focusable="true"
          data-tv-autofocus="true"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          className="w-full ps-12 pe-12 py-4 rounded-2xl glass-panel text-white placeholder:text-slate-500 text-sm sm:text-base focus:outline-none focus:border-[#3B82F6]"
        />
        {query && (
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => setQuery('')}
            className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white"
            aria-label="Clear query"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Filters & Sorting Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'movie', 'series'] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              data-tv-focusable="true"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] ${
                category === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'glass-button text-slate-300 hover:text-white'
              }`}
            >
              {cat === 'all'
                ? t.search.allCategories
                : cat === 'movie'
                  ? t.search.moviesOnly
                  : t.search.seriesOnly}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            data-tv-focusable="true"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="px-3.5 py-2 rounded-xl glass-panel text-xs font-medium text-slate-200 focus:outline-none focus:border-[#3B82F6] min-h-[40px]"
          >
            <option value="ALL" className="bg-[#0B101E]">
              {t.catalog.allGenres}
            </option>
            {ALL_GENRES.map((genre) => (
              <option key={genre} value={genre} className="bg-[#0B101E]">
                {t.genres[genre] || genre}
              </option>
            ))}
          </select>

          <select
            data-tv-focusable="true"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3.5 py-2 rounded-xl glass-panel text-xs font-medium text-slate-200 focus:outline-none focus:border-[#3B82F6] min-h-[40px]"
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
          </select>
        </div>
      </div>

      {/* Local Search History + Suggestions */}
      <div className="flex flex-col gap-4">
        {searchHistory.length > 0 && (
          <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Clock className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>{t.search.recentSearches}</span>
              </div>
              <button
                type="button"
                data-tv-focusable="true"
                onClick={clearSearchHistory}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.search.clearHistory}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((term) => (
                <button
                  key={term}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setQuery(term)}
                  className="px-3 py-1.5 rounded-lg glass-button text-xs text-slate-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 me-1">{t.search.suggestionsTitle}:</span>
          {suggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              data-tv-focusable="true"
              onClick={() => applySuggestion(sug)}
              className="px-3 py-1.5 rounded-lg glass-button text-xs text-slate-300 hover:text-white"
            >
              {sug}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-400">
        <span>{t.search.resultsCount.replace('{n}', String(filteredItems.length))}</span>
      </div>

      {/* Poster Grid or Helpful Empty State */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-10 flex flex-col items-center text-center max-w-lg mx-auto my-6">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 flex items-center justify-center text-[#60A5FA] mb-4">
            <SearchIcon className="w-5 h-5" />
          </div>
          <h2 className="font-display text-xl font-semibold text-white mb-2">
            {t.search.emptyTitle}
          </h2>
          <p className="text-sm text-slate-400 mb-6">{t.search.emptyDesc}</p>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setSelectedGenre('ALL');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white transition-colors"
          >
            {t.catalog.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
};
