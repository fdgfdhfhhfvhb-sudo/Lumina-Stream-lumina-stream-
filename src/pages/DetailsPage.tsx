import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  Link2,
  Play,
} from 'lucide-react';
import { MediaArtwork } from '../components/MediaArtwork';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { MEDIA_CATALOG } from '../data/catalog';
import { isMediaRestrictedForProfile } from '../utils/storage';

export const DetailsPage: React.FC<{ mediaId?: string }> = ({ mediaId }) => {
  const {
    activeProfile,
    language,
    t,
    navigate,
    goBack,
    toggleWatchlist,
    isInWatchlist,
    setCustomStreamUrl,
    requestParentalUnlock,
  } = useApp();

  const item = useMemo(
    () => MEDIA_CATALOG.find((m) => m.id === mediaId) || MEDIA_CATALOG[0],
    [mediaId]
  );

  const [selectedSeasonNum, setSelectedSeasonNum] = useState<number>(
    item.seasons?.[0]?.seasonNumber || 1
  );
  const [showCustomUrlForm, setShowCustomUrlForm] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState(
    activeProfile?.customStreams[item.id] || ''
  );
  const [urlSavedNotice, setUrlSavedNotice] = useState(false);

  const saved = isInWatchlist(item.id);
  const restricted = isMediaRestrictedForProfile(item, activeProfile);

  const existingProgress = useMemo(() => {
    if (!activeProfile) return undefined;
    return activeProfile.watchHistory.find(
      (h) => h.mediaId === item.id && !h.completed && h.progressSeconds > 5
    );
  }, [activeProfile, item.id]);

  const activeSeason = useMemo(
    () => item.seasons?.find((s) => s.seasonNumber === selectedSeasonNum) || item.seasons?.[0],
    [item.seasons, selectedSeasonNum]
  );

  const relatedItems = useMemo(() => {
    return MEDIA_CATALOG.filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.genres.some((g) => item.genres.includes(g)) &&
        (!activeProfile?.isChild || !isMediaRestrictedForProfile(candidate, activeProfile))
    ).slice(0, 5);
  }, [item, activeProfile]);

  const handlePlay = (episodeId?: string) => {
    const start = () => {
      const targetEpisodeId =
        episodeId ||
        existingProgress?.episodeId ||
        (item.type === 'series' ? item.seasons?.[0]?.episodes[0]?.id : undefined);
      navigate({
        page: 'player',
        mediaId: item.id,
        episodeId: targetEpisodeId,
      });
    };

    if (restricted) {
      requestParentalUnlock(start);
    } else {
      start();
    }
  };

  const handleSaveCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomStreamUrl(item.id, customUrlInput);
    setUrlSavedNotice(true);
    window.setTimeout(() => setUrlSavedNotice(false), 2600);
  };

  return (
    <div className="flex flex-col gap-9 pb-10">
      {/* Back button */}
      <div>
        <button
          type="button"
          data-tv-focusable="true"
          onClick={goBack}
          className="glass-button px-4 py-2 rounded-xl text-xs font-medium text-slate-200 inline-flex items-center gap-2 min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.nav.back}</span>
        </button>
      </div>

      {/* Cinematic Backdrop + Poster + Metadata */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-800/80">
        <div className="absolute inset-0">
          <MediaArtwork item={item} variant="backdrop" title={item.title[language]} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/80 to-[#070A12]/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070A12]/95 via-[#070A12]/65 to-transparent rtl:bg-gradient-to-l" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row gap-8 items-start">
          {/* Vertical Poster */}
          <div className="w-[180px] sm:w-[220px] shrink-0 rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-[3/4]">
            <MediaArtwork item={item} variant="poster" title={item.title[language]} />
          </div>

          {/* Details Metadata */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-300">
              <span className="text-[#60A5FA] font-semibold uppercase">
                {item.type === 'series' ? t.catalog.seriesType : t.catalog.movieType}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.year}</span>
              <span aria-hidden="true">·</span>
              <span>
                {item.durationMinutes} {t.details.minutesUnit}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.ageRating}</span>
              <span aria-hidden="true">·</span>
              <span>{item.quality}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              {item.title[language]}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {item.description[language]}
            </p>

            {/* Unboxed Credits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm max-w-2xl">
              <div>
                <span className="text-slate-400">{t.details.cast}: </span>
                <span className="text-slate-200">{item.cast.join(', ')}</span>
              </div>
              <div>
                <span className="text-slate-400">{t.details.directors}: </span>
                <span className="text-slate-200">{item.directors.join(', ')}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400">{item.genres.map((g) => t.genres[g] || g).join(' · ')}</span>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                data-tv-focusable="true"
                data-tv-autofocus="true"
                onClick={() => handlePlay()}
                className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-blue-950/60 min-h-[46px] whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{existingProgress ? t.details.resumePlay : t.details.playNow}</span>
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => toggleWatchlist(item.id)}
                className="px-5 py-3 rounded-xl glass-button text-white font-medium text-sm flex items-center gap-2 min-h-[46px] whitespace-nowrap"
              >
                {saved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-[#60A5FA]" />
                    <span>{t.details.removeWatchlist}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>{t.details.addWatchlist}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => setShowCustomUrlForm((v) => !v)}
                className="px-4 py-3 rounded-xl glass-button text-slate-300 hover:text-white text-xs font-medium flex items-center gap-2 min-h-[46px] whitespace-nowrap"
              >
                <Link2 className="w-4 h-4" />
                <span>{t.details.customUrlButton}</span>
              </button>
            </div>

            {showCustomUrlForm && (
              <form
                onSubmit={handleSaveCustomUrl}
                className="mt-2 p-4 rounded-2xl glass-panel max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <input
                  type="url"
                  data-tv-focusable="true"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  placeholder={t.player.urlPlaceholder}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070A12]/75 border border-slate-700/70 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#3B82F6]"
                />
                <button
                  type="submit"
                  data-tv-focusable="true"
                  className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white whitespace-nowrap"
                >
                  {t.profile.saveName}
                </button>
                {urlSavedNotice && (
                  <span className="text-xs text-[#60A5FA] flex items-center gap-1 whitespace-nowrap">
                    <Check className="w-3.5 h-3.5" />
                    {t.details.customUrlSaved}
                  </span>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Series Season Selector & Episode List */}
      {item.type === 'series' && item.seasons && item.seasons.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              {t.details.seasonsAndEpisodes}
            </h2>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {item.seasons.map((season) => (
                <button
                  key={season.seasonNumber}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setSelectedSeasonNum(season.seasonNumber)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors min-h-[40px] ${
                    activeSeason?.seasonNumber === season.seasonNumber
                      ? 'bg-[#2563EB] text-white'
                      : 'glass-button text-slate-300 hover:text-white'
                  }`}
                >
                  {season.title[language]}
                </button>
              ))}
            </div>
          </div>

          {activeSeason && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeSeason.episodes.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => handlePlay(ep.id)}
                  className="group glass-panel rounded-2xl p-4 text-start flex flex-col sm:flex-row gap-4 hover:border-[#3B82F6]/45 transition-colors"
                >
                  <div
                    className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden shrink-0 border border-white/10"
                    style={{ background: ep.thumbnailGradient }}
                  >
                    {ep.thumbnailAsset && (
                      <img
                        src={ep.thumbnailAsset}
                        alt={ep.title[language]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-80"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-10 h-10 rounded-full bg-[#2563EB]/90 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Play className="w-4 h-4 fill-current ms-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2 end-2 text-[11px] font-mono-tabular text-white bg-black/65 px-2 py-0.5 rounded">
                      {ep.durationMinutes} {t.details.minutesUnit}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                    <span className="text-xs font-mono-tabular text-[#60A5FA]">
                      {t.details.episode.replace('{n}', String(ep.episodeNumber))}
                    </span>
                    <h3 className="font-display text-base font-semibold text-white truncate">
                      {ep.title[language]}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {ep.description[language]}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Related Recommendations */}
      {relatedItems.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-display text-xl font-semibold text-white">
            {t.details.relatedTitles}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {relatedItems.map((rel) => (
              <MediaCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
