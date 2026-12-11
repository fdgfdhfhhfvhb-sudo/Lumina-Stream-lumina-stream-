import React, { useMemo, useState } from 'react';
import { Lock, Play, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LIVE_CHANNELS } from '../data/catalog';
import { LiveChannel } from '../types/streaming';
import { isRatingAllowed } from '../utils/storage';

type LiveCategory = 'All' | LiveChannel['category'];

const CATEGORIES: LiveCategory[] = ['All', 'Cinema', 'News', 'Documentary', 'Science', 'Music', 'Kids'];

export const LiveTvPage: React.FC = () => {
  const { activeProfile, language, t, navigate, requestParentalUnlock } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<LiveCategory>('All');

  const visibleChannels = useMemo(() => {
    return LIVE_CHANNELS.filter((ch) => {
      if (selectedCategory !== 'All' && ch.category !== selectedCategory) return false;
      if (activeProfile?.isChild && !isRatingAllowed(ch.ageRating, activeProfile.maxAgeRating)) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, activeProfile]);

  const featuredChannels = useMemo(
    () => visibleChannels.filter((ch) => ch.isFeatured),
    [visibleChannels]
  );

  const openChannel = (channel: LiveChannel) => {
    const locked = activeProfile ? !isRatingAllowed(channel.ageRating, activeProfile.maxAgeRating) : false;
    if (locked) {
      requestParentalUnlock(() => navigate({ page: 'live-player', channelId: channel.id }));
    } else {
      navigate({ page: 'live-player', channelId: channel.id });
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {t.liveTv.title}
        </h1>
        <p className="text-sm text-slate-400 mt-1">{t.liveTv.subtitle}</p>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            data-tv-focusable="true"
            data-tv-autofocus={cat === 'All' ? 'true' : undefined}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[40px] ${
              selectedCategory === cat
                ? 'bg-[#2563EB] text-white'
                : 'glass-button text-slate-300 hover:text-white'
            }`}
          >
            {t.liveTv.categories[cat]}
          </button>
        ))}
      </div>

      {/* Featured Live Channels */}
      {featuredChannels.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            {t.liveTv.featuredChannels}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredChannels.map((ch) => {
              const locked = activeProfile
                ? !isRatingAllowed(ch.ageRating, activeProfile.maxAgeRating)
                : false;

              return (
                <button
                  key={ch.id}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => openChannel(ch)}
                  className="group glass-panel-elevated rounded-2xl p-5 text-start flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-sm tracking-wide text-white border border-white/15 shrink-0 shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${ch.logoTheme.bg}, #070A12)`,
                        boxShadow: `0 10px 24px -8px ${ch.logoTheme.accent}55`,
                      }}
                    >
                      {ch.logoTheme.code}
                    </div>

                    <div className="flex items-center gap-2 font-mono-tabular text-xs">
                      <span className="text-slate-400">
                        {t.liveTv.channelNumber.replace('{n}', ch.number)}
                      </span>
                      <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        {t.liveTv.liveBadge}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-white mb-1">
                      {ch.name[language]}
                    </h3>
                    <p className="text-xs text-[#60A5FA] font-medium mb-2">
                      {ch.programTitle[language]}
                    </p>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {ch.description[language]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800/70">
                    <span className="text-xs text-slate-400">
                      {t.liveTv.categories[ch.category]} · {ch.ageRating}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-[#60A5FA] transition-colors">
                      {locked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>{t.catalog.unlockPrompt}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{t.liveTv.watchChannel}</span>
                        </>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* All Channels List */}
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
          {t.liveTv.allChannels}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleChannels.map((ch) => {
            const locked = activeProfile
              ? !isRatingAllowed(ch.ageRating, activeProfile.maxAgeRating)
              : false;

            return (
              <button
                key={ch.id}
                type="button"
                data-tv-focusable="true"
                onClick={() => openChannel(ch)}
                className="group glass-panel rounded-2xl p-4 text-start flex items-center gap-4 hover:border-[#3B82F6]/40 transition-colors"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white border border-white/10 shrink-0"
                  style={{ background: `linear-gradient(135deg, ${ch.logoTheme.bg}, #070A12)` }}
                >
                  {ch.logoTheme.code}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-slate-400 mb-0.5">
                    <span>{t.liveTv.channelNumber.replace('{n}', ch.number)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.liveTv.categories[ch.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-400 font-semibold">{t.liveTv.liveBadge}</span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-white truncate">
                    {ch.name[language]}
                  </h3>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {ch.programTitle[language]}
                  </p>
                </div>

                <div className="w-9 h-9 rounded-xl glass-button flex items-center justify-center text-slate-300 group-hover:text-white shrink-0">
                  {locked ? <Lock className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
