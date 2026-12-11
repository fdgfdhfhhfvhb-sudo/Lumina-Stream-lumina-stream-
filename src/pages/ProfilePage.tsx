import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Edit3,
  Globe,
  Link2,
  Lock,
  Plus,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_GENRES, MEDIA_CATALOG, PROFILE_AVATARS } from '../data/catalog';
import { AgeRating, LanguageCode } from '../types/streaming';

const AGE_RATINGS: AgeRating[] = ['G', 'PG', 'PG-13', 'R'];

export const ProfilePage: React.FC = () => {
  const {
    profiles,
    activeProfile,
    language,
    t,
    navigate,
    createProfile,
    switchProfile,
    renameProfile,
    updateProfileAvatar,
    deleteProfile,
    setLanguage,
    toggleWatchlist,
    removeWatchHistoryEntry,
    clearWatchHistory,
    clearAllCustomStreams,
    updateParentalSettings,
    requestParentalUnlock,
  } = useApp();

  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileChild, setNewProfileChild] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [renameValue, setRenameValue] = useState(activeProfile?.name || '');
  const [pinInput, setPinInput] = useState('');
  const [parentalUnlocked, setParentalUnlocked] = useState(!activeProfile?.parentalPin);
  const [deleteWarning, setDeleteWarning] = useState(false);

  const activeAvatar =
    PROFILE_AVATARS.find((a) => a.id === activeProfile?.avatarId) || PROFILE_AVATARS[0];

  const watchlistMedia = useMemo(() => {
    if (!activeProfile) return [];
    return activeProfile.watchlist
      .map((id) => MEDIA_CATALOG.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [activeProfile]);

  const watchHistoryItems = useMemo(() => {
    if (!activeProfile) return [];
    return activeProfile.watchHistory
      .map((entry) => ({
        entry,
        media: MEDIA_CATALOG.find((m) => m.id === entry.mediaId),
      }))
      .filter((pair): pair is { entry: typeof pair.entry; media: NonNullable<typeof pair.media> } =>
        Boolean(pair.media)
      );
  }, [activeProfile]);

  if (!activeProfile) return null;

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProfileName.trim();
    if (!trimmed) return;
    createProfile(trimmed, { isChild: newProfileChild });
    setNewProfileName('');
    setNewProfileChild(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (renameValue.trim()) {
      renameProfile(activeProfile.id, renameValue.trim());
    }
    setEditingName(false);
  };

  const handleDeleteProfile = (id: string) => {
    const ok = deleteProfile(id);
    if (!ok) {
      setDeleteWarning(true);
      window.setTimeout(() => setDeleteWarning(false), 3000);
    }
  };

  const withParentalAccess = (action: () => void) => {
    if (activeProfile.parentalPin && !parentalUnlocked) {
      requestParentalUnlock(() => {
        setParentalUnlocked(true);
        action();
      });
    } else {
      action();
    }
  };

  const toggleRestrictedGenre = (genre: string) => {
    withParentalAccess(() => {
      const current = activeProfile.restrictedGenres;
      const next = current.includes(genre)
        ? current.filter((g) => g !== genre)
        : [...current, genre];
      updateParentalSettings({ restrictedGenres: next });
    });
  };

  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4) return;
    withParentalAccess(() => {
      updateParentalSettings({ parentalPin: pinInput });
      setPinInput('');
      setParentalUnlocked(true);
    });
  };

  const customStreamCount = Object.keys(activeProfile.customStreams).length;

  return (
    <div className="flex flex-col gap-8 pb-10 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {t.profile.title}
        </h1>
      </div>

      {/* Active Profile Card + Avatar Selector */}
      <section className="glass-panel-elevated rounded-3xl p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center font-display font-bold text-2xl text-white border border-white/15 shrink-0"
              style={{ background: `linear-gradient(135deg, ${activeAvatar.from}, ${activeAvatar.to})` }}
            >
              {activeProfile.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <span className="text-xs text-[#60A5FA] font-medium">
                {t.profile.activeProfile}
              </span>
              {editingName ? (
                <form onSubmit={handleRenameSubmit} className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    autoFocus
                    maxLength={28}
                    data-tv-focusable="true"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#070A12]/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                  />
                  <button
                    type="submit"
                    data-tv-focusable="true"
                    className="px-3 py-1.5 rounded-xl bg-[#2563EB] text-xs font-semibold text-white"
                  >
                    {t.profile.saveName}
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2.5 mt-0.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {activeProfile.name}
                  </h2>
                  <button
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => {
                      setRenameValue(activeProfile.name);
                      setEditingName(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60"
                    aria-label={t.profile.editName}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-400 font-mono-tabular mt-0.5">
                {activeProfile.maxAgeRating} · {activeProfile.isChild ? t.profile.childFriendlyMode : 'Standard'}
              </p>
            </div>
          </div>

          {/* Avatar Picker */}
          <div className="flex flex-col gap-2">
            <span className="text-xs text-slate-400">{t.profile.chooseAvatar}</span>
            <div className="flex items-center gap-2 flex-wrap">
              {PROFILE_AVATARS.map((av) => {
                const selected = av.id === activeProfile.avatarId;
                return (
                  <button
                    key={av.id}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => updateProfileAvatar(activeProfile.id, av.id)}
                    aria-label={av.label}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm transition-transform ${
                      selected
                        ? 'ring-2 ring-[#60A5FA] scale-105'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${av.from}, ${av.to})` }}
                  >
                    {selected ? <Check className="w-4 h-4" /> : av.symbol}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Switch / Create / Delete Profiles */}
        <div className="pt-5 border-t border-slate-800/70 flex flex-col gap-4">
          <h3 className="font-display text-sm font-semibold text-slate-200">
            {t.profile.switchProfile}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {profiles.map((prof) => {
              const av = PROFILE_AVATARS.find((a) => a.id === prof.avatarId) || PROFILE_AVATARS[0];
              const isActive = prof.id === activeProfile.id;
              return (
                <div
                  key={prof.id}
                  className={`p-3 rounded-2xl flex items-center justify-between gap-3 border ${
                    isActive
                      ? 'bg-[#2563EB]/20 border-[#3B82F6]/45'
                      : 'bg-[#070A12]/45 border-slate-800/80'
                  }`}
                >
                  <button
                    type="button"
                    data-tv-focusable="true"
                    data-tv-autofocus={isActive ? 'true' : undefined}
                    onClick={() => {
                      switchProfile(prof.id);
                      setParentalUnlocked(!prof.parentalPin);
                    }}
                    className="flex items-center gap-3 text-start min-w-0 flex-1 rounded-xl"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                      style={{ background: `linear-gradient(135deg, ${av.from}, ${av.to})` }}
                    >
                      {prof.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{prof.name}</p>
                      <p className="text-[11px] text-slate-400 font-mono-tabular">
                        {prof.maxAgeRating}
                      </p>
                    </div>
                  </button>

                  {profiles.length > 1 && (
                    <button
                      type="button"
                      data-tv-focusable="true"
                      onClick={() => handleDeleteProfile(prof.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/60"
                      aria-label={t.profile.deleteProfile}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {deleteWarning && (
            <p className="text-xs text-rose-400">{t.profile.cannotDeleteLast}</p>
          )}

          {/* Create New Profile Form */}
          <form onSubmit={handleCreateProfile} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <div className="relative flex-1">
              <UserPlus className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                maxLength={28}
                data-tv-focusable="true"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder={t.profile.newProfilePlaceholder}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#070A12]/70 border border-slate-700/70 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 px-3 py-2 rounded-xl bg-[#070A12]/45 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                data-tv-focusable="true"
                checked={newProfileChild}
                onChange={(e) => setNewProfileChild(e.target.checked)}
                className="w-4 h-4 accent-[#3B82F6]"
              />
              <span>{t.profile.childFriendlyMode}</span>
            </label>

            <button
              type="submit"
              data-tv-focusable="true"
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t.profile.createProfile}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Language Selector (English / French / Arabic RTL) */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB]/20 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              {t.profile.languageTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{t.profile.languageDesc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(
            [
              { code: 'en', label: 'English' },
              { code: 'fr', label: 'Français' },
              { code: 'ar', label: 'العربية' },
            ] as Array<{ code: LanguageCode; label: string }>
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              data-tv-focusable="true"
              onClick={() => setLanguage(item.code)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[42px] ${
                language === item.code
                  ? 'bg-[#2563EB] text-white'
                  : 'glass-button text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Parental Controls */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/20 flex items-center justify-center text-[#60A5FA] shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {t.profile.parentalTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{t.profile.parentalDesc}</p>
            </div>
          </div>

          {activeProfile.parentalPin && !parentalUnlocked && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => requestParentalUnlock(() => setParentalUnlocked(true))}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-xs font-semibold text-white flex items-center gap-1.5 shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.profile.unlockBtn}</span>
            </button>
          )}
        </div>

        {/* Child Mode + Max Age Rating */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="p-4 rounded-2xl bg-[#070A12]/50 border border-slate-800/80 flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-sm font-medium text-slate-200">{t.profile.childFriendlyMode}</span>
            <input
              type="checkbox"
              data-tv-focusable="true"
              checked={activeProfile.isChild}
              onChange={(e) => {
                const nextChild = e.target.checked;
                withParentalAccess(() =>
                  updateParentalSettings({
                    isChild: nextChild,
                    maxAgeRating: nextChild ? 'PG' : 'R',
                  })
                );
              }}
              className="w-5 h-5 accent-[#3B82F6]"
            />
          </label>

          <div className="p-4 rounded-2xl bg-[#070A12]/50 border border-slate-800/80 flex flex-col gap-2">
            <span className="text-xs font-medium text-slate-400">{t.profile.maxAgeRating}</span>
            <div className="flex items-center gap-2">
              {AGE_RATINGS.map((rating) => (
                <button
                  key={rating}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() =>
                    withParentalAccess(() => updateParentalSettings({ maxAgeRating: rating }))
                  }
                  className={`flex-1 py-2 rounded-xl text-xs font-mono-tabular font-semibold transition-colors ${
                    activeProfile.maxAgeRating === rating
                      ? 'bg-[#2563EB] text-white'
                      : 'glass-button text-slate-300'
                  }`}
                >
                  {rating}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Restricted Categories */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-slate-400">{t.profile.restrictedGenres}</span>
          <div className="flex flex-wrap gap-2">
            {ALL_GENRES.map((genre) => {
              const restricted = activeProfile.restrictedGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => toggleRestrictedGenre(genre)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                    restricted
                      ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                      : 'glass-button text-slate-300'
                  }`}
                >
                  {t.genres[genre] || genre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Parental PIN Management */}
        <div className="pt-4 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-200">{t.profile.parentalPinLabel}</span>
          <div className="flex items-center gap-2">
            <form onSubmit={handleSetPin} className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                data-tv-focusable="true"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t.profile.pinPlaceholder}
                className="w-28 px-3 py-2 rounded-xl bg-[#070A12]/75 border border-slate-700 text-center text-sm font-mono-tabular text-white focus:outline-none focus:border-[#3B82F6]"
              />
              <button
                type="submit"
                data-tv-focusable="true"
                disabled={pinInput.length !== 4}
                className="px-4 py-2 rounded-xl bg-[#2563EB] disabled:opacity-50 text-xs font-semibold text-white"
              >
                {t.profile.setPin}
              </button>
            </form>

            {activeProfile.parentalPin && (
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => withParentalAccess(() => updateParentalSettings({ parentalPin: null }))}
                className="px-3 py-2 rounded-xl glass-button text-xs font-medium text-rose-300"
              >
                {t.profile.removePin}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile Watch History (Strictly populated only from real playback) */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#60A5FA]" />
            <h2 className="font-display text-lg font-semibold text-white">
              {t.profile.watchHistoryTitle}
            </h2>
          </div>

          {watchHistoryItems.length > 0 && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={clearWatchHistory}
              className="px-3.5 py-2 rounded-xl glass-button text-xs font-medium text-rose-300 hover:text-rose-200"
            >
              {t.profile.clearHistory}
            </button>
          )}
        </div>

        {watchHistoryItems.length === 0 ? (
          <p className="text-sm text-slate-400">{t.profile.emptyHistory}</p>
        ) : (
          <div className="flex flex-col divide-y divide-slate-800/70">
            {watchHistoryItems.map(({ entry, media }) => (
              <div
                key={`${entry.mediaId}-${entry.episodeId || 'main'}`}
                className="py-3 flex items-center justify-between gap-4"
              >
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() =>
                    navigate({
                      page: 'player',
                      mediaId: media.id,
                      episodeId: entry.episodeId,
                    })
                  }
                  className="text-start min-w-0 flex-1 rounded-xl p-1"
                >
                  <p className="text-sm font-semibold text-white truncate">
                    {media.title[language]}
                    {entry.seasonNumber && entry.episodeNumber
                      ? ` · ${t.home.episodeShort
                          .replace('{s}', String(entry.seasonNumber))
                          .replace('{e}', String(entry.episodeNumber))}`
                      : ''}
                  </p>
                  <p className="text-xs text-slate-400 font-mono-tabular mt-0.5">
                    {entry.completed ? t.profile.completedLabel : t.profile.inProgressLabel} ·{' '}
                    {Math.round(
                      (entry.progressSeconds / Math.max(1, entry.durationSeconds)) * 100
                    )}
                    %
                  </p>
                </button>
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => removeWatchHistoryEntry(entry.mediaId, entry.episodeId)}
                  className="px-3 py-1.5 rounded-lg glass-button text-xs text-slate-300 hover:text-rose-300 shrink-0"
                >
                  {t.profile.removeEntry}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Profile Saved Watchlist Management */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <Bookmark className="w-5 h-5 text-[#60A5FA]" />
          <h2 className="font-display text-lg font-semibold text-white">
            {t.profile.savedWatchlistTitle}
          </h2>
        </div>

        {watchlistMedia.length === 0 ? (
          <p className="text-sm text-slate-400">{t.profile.emptyWatchlist}</p>
        ) : (
          <div className="flex flex-col divide-y divide-slate-800/70">
            {watchlistMedia.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => navigate({ page: 'details', mediaId: m.id })}
                  className="text-start min-w-0 flex-1 rounded-xl p-1"
                >
                  <p className="text-sm font-semibold text-white truncate">{m.title[language]}</p>
                  <p className="text-xs text-slate-400 font-mono-tabular">
                    {m.year} · {m.ageRating}
                  </p>
                </button>
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => toggleWatchlist(m.id)}
                  className="px-3 py-1.5 rounded-lg glass-button text-xs text-slate-300 hover:text-rose-300 shrink-0"
                >
                  {t.profile.removeEntry}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Custom Stream URLs Summary */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link2 className="w-5 h-5 text-[#60A5FA] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              {t.profile.customStreamsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {t.profile.customStreamsDesc}
            </p>
          </div>
        </div>

        {customStreamCount > 0 && (
          <button
            type="button"
            data-tv-focusable="true"
            onClick={clearAllCustomStreams}
            className="px-4 py-2 rounded-xl glass-button text-xs font-medium text-rose-300 whitespace-nowrap shrink-0"
          >
            {t.profile.clearCustomStreams} ({customStreamCount})
          </button>
        )}
      </section>
    </div>
  );
};
