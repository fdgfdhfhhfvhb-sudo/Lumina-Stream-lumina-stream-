import React from 'react';
import { BookmarkCheck, Lock, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaItem, WatchHistoryEntry } from '../types/streaming';
import { isMediaRestrictedForProfile } from '../utils/storage';
import { MediaArtwork } from './MediaArtwork';

interface MediaCardProps {
  item: MediaItem;
  progressEntry?: WatchHistoryEntry;
  layout?: 'carousel' | 'grid';
  onOpen?: (item: MediaItem) => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  progressEntry,
  layout = 'grid',
  onOpen,
}) => {
  const { activeProfile, language, t, isInWatchlist, navigate, requestParentalUnlock } = useApp();
  const title = item.title[language];
  const saved = isInWatchlist(item.id);
  const restricted = isMediaRestrictedForProfile(item, activeProfile);

  const handleActivate = () => {
    const go = () => {
      if (onOpen) {
        onOpen(item);
      } else {
        navigate({ page: 'details', mediaId: item.id });
      }
    };
    if (restricted) {
      requestParentalUnlock(go);
    } else {
      go();
    }
  };

  const progressPct =
    progressEntry && progressEntry.durationSeconds > 0
      ? Math.min(100, Math.max(4, Math.round((progressEntry.progressSeconds / progressEntry.durationSeconds) * 100)))
      : 0;

  const remainingMin =
    progressEntry && progressEntry.durationSeconds > 0
      ? Math.max(1, Math.ceil((progressEntry.durationSeconds - progressEntry.progressSeconds) / 60))
      : 0;

  return (
    <button
      type="button"
      data-tv-focusable="true"
      onClick={handleActivate}
      className={`group relative flex flex-col text-start rounded-2xl overflow-hidden glass-panel transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
        layout === 'carousel'
          ? 'w-[168px] sm:w-[196px] lg:w-[216px] shrink-0'
          : 'w-full'
      }`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0B101E]">
        <MediaArtwork
          item={item}
          variant="poster"
          title={title}
          className={`transition-transform duration-300 group-hover:scale-105 ${
            restricted ? 'blur-md scale-105 opacity-45' : ''
          }`}
        />

        {/* Measured contrast scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/25 to-transparent" />

        {/* Parental lock overlay if restricted */}
        {restricted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-[#070A12]/65">
            <div className="w-10 h-10 rounded-full glass-panel flex items-center justify-center mb-2 text-[#60A5FA]">
              <Lock className="w-4 h-4" />
            </div>
            <span className="text-xs font-medium text-slate-200 leading-snug">
              {t.catalog.lockedByParental}
            </span>
          </div>
        )}

        {/* Saved indicator */}
        {saved && !restricted && (
          <div
            className="absolute top-2.5 end-2.5 w-8 h-8 rounded-lg bg-[#070A12]/75 border border-[#60A5FA]/40 flex items-center justify-center text-[#60A5FA]"
            title={t.home.inWatchlist}
          >
            <BookmarkCheck className="w-4 h-4" />
          </div>
        )}

        {/* Hover play cue */}
        {!restricted && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <span className="w-12 h-12 rounded-full bg-[#3B82F6]/90 text-white flex items-center justify-center shadow-lg shadow-blue-950/60">
              <Play className="w-5 h-5 fill-current ms-0.5" />
            </span>
          </div>
        )}

        {/* Real playback progress bar for Continue Watching */}
        {progressEntry && progressPct > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-800/90">
            <div
              className="h-full bg-[#3B82F6]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      <div className="p-3.5 flex flex-col gap-1">
        <h3 className="font-display text-sm sm:text-[15px] font-semibold text-slate-100 truncate">
          {title}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate font-mono-tabular">
          <span>{item.year}</span>
          <span aria-hidden="true">·</span>
          <span>{item.ageRating}</span>
          {progressEntry ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#60A5FA]">
                {progressEntry.seasonNumber && progressEntry.episodeNumber
                  ? `${t.home.episodeShort
                      .replace('{s}', String(progressEntry.seasonNumber))
                      .replace('{e}', String(progressEntry.episodeNumber))} `
                  : ''}
                {t.home.minutesLeft.replace('{m}', String(remainingMin))}
              </span>
            </>
          ) : (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">
                {t.genres[item.genres[0]] || item.genres[0]}
              </span>
            </>
          )}
        </div>
      </div>
    </button>
  );
};
