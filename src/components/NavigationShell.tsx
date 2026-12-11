import React from 'react';
import {
  Bookmark,
  Film,
  Home,
  Radio,
  Search,
  Tv,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROFILE_AVATARS } from '../data/catalog';
import { AppPage } from '../types/streaming';

interface NavItem {
  page: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate, activeProfile, deviceMode, isTvMode, t } = useApp();

  const navItems: NavItem[] = [
    { page: 'home', label: t.nav.home, icon: Home },
    { page: 'search', label: t.nav.search, icon: Search },
    { page: 'live-tv', label: t.nav.liveTv, icon: Radio },
    { page: 'series', label: t.nav.series, icon: Tv },
    { page: 'movies', label: t.nav.movies, icon: Film },
    { page: 'watchlist', label: t.nav.watchlist, icon: Bookmark },
    { page: 'profile', label: t.nav.profile, icon: User },
  ];

  const mobileNavItems: NavItem[] = [
    { page: 'home', label: t.nav.home, icon: Home },
    { page: 'search', label: t.nav.search, icon: Search },
    { page: 'live-tv', label: t.nav.liveTv, icon: Radio },
    { page: 'movies', label: t.nav.movies, icon: Film },
    { page: 'profile', label: t.nav.profile, icon: User },
  ];

  const activeAvatar =
    PROFILE_AVATARS.find((a) => a.id === activeProfile?.avatarId) || PROFILE_AVATARS[0];

  const isNavActive = (itemPage: AppPage) => route.page === itemPage;

  // Smart TV ONLY Navigation Shell (never shown on phones, tablets, or regular desktops)
  if (isTvMode && deviceMode === 'tv') {
    return (
      <div className="min-h-screen flex bg-[#070A12]">
        <aside
          aria-label="Smart TV Navigation"
          className="sticky top-0 h-screen w-[240px] xl:w-[264px] shrink-0 glass-panel border-e border-slate-800/70 flex flex-col justify-between p-6 z-40"
        >
          <div className="flex flex-col gap-7">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => navigate({ page: 'home' })}
              className="flex items-center gap-3.5 text-start px-2.5 py-2 rounded-2xl focus-visible:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center font-display font-bold text-white text-lg shadow-lg shadow-blue-950/60 shrink-0">
                L
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-white truncate">
                {t.brandName}
              </span>
            </button>

            <nav className="flex flex-col gap-2" aria-label="TV Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.page);
                return (
                  <button
                    key={item.page}
                    type="button"
                    data-tv-focusable="true"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => navigate({ page: item.page })}
                    className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-base font-medium whitespace-nowrap transition-colors min-h-[52px] ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-950/60'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {activeProfile && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => navigate({ page: 'profile' })}
              className="flex items-center gap-3 p-3 rounded-2xl glass-button text-start w-full min-h-[56px]"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-base border border-white/15 shrink-0"
                style={{ background: `linear-gradient(135deg, ${activeAvatar.from}, ${activeAvatar.to})` }}
              >
                {activeProfile.name.charAt(0).toUpperCase() || activeAvatar.symbol}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{activeProfile.name}</p>
                <p className="text-xs text-slate-400 truncate font-mono-tabular">
                  {activeProfile.maxAgeRating} · {languageLabel(activeProfile.language)}
                </p>
              </div>
            </button>
          )}
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="px-10 pt-5 pb-1 flex items-center justify-end">
            <div className="flex items-center gap-2 text-xs text-slate-400 glass-panel px-4 py-2 rounded-xl">
              <span className="font-mono-tabular text-[#60A5FA] font-semibold">D-PAD</span>
              <span>{t.nav.tvHint}</span>
            </div>
          </div>

          <main className="flex-1 w-full max-w-[1600px] mx-auto px-10 py-6">{children}</main>
        </div>
      </div>
    );
  }

  // Mobile and Tablet Touch Navigation (No Smart TV UI)
  if (deviceMode === 'mobile' || deviceMode === 'tablet') {
    return (
      <div className="min-h-screen flex flex-col bg-[#070A12] pb-20">
        {/* Non-sticky top brand bar to honor 15% mobile sticky viewport budget */}
        <header className="px-4 py-3.5 flex items-center justify-between gap-4 border-b border-slate-800/50">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex items-center gap-2.5 shrink-0 min-h-[44px]"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center font-display font-bold text-white text-sm">
              L
            </div>
            <span className="font-display text-lg font-bold text-white whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'series' })}
              className={`px-3 py-2 rounded-lg text-xs font-medium min-h-[40px] whitespace-nowrap ${
                route.page === 'series'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.nav.series}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'watchlist' })}
              className={`px-3 py-2 rounded-lg text-xs font-medium min-h-[40px] whitespace-nowrap ${
                route.page === 'watchlist'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.nav.watchlist}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full px-4 py-5">{children}</main>

        {/* Fixed Touch Bottom Navigation Bar (<= 15% viewport height, >= 44px hit targets) */}
        <nav
          aria-label="Mobile Navigation"
          className="fixed bottom-0 inset-x-0 z-40 glass-panel-elevated border-t border-slate-800/80 pb-safe"
        >
          <div className="grid grid-cols-5 items-center h-16 max-w-xl mx-auto">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.page);
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigate({ page: item.page })}
                  className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors ${
                    active ? 'text-[#60A5FA]' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium mt-1 truncate max-w-[64px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  // Desktop & Laptop Frosted Glass Sidebar Navigation
  return (
    <div className="min-h-screen flex bg-[#070A12]">
      <aside className="sticky top-0 h-screen w-[248px] shrink-0 glass-panel border-e border-slate-800/70 flex flex-col justify-between p-5 z-30">
        <div className="flex flex-col gap-8">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex items-center gap-3 text-start px-2 py-1 focus-visible:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center font-display font-bold text-white text-base shadow-lg shadow-blue-950/60 shrink-0">
              L
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.page);
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigate({ page: item.page })}
                  className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors min-h-[42px] ${
                    active
                      ? 'bg-[#2563EB]/20 text-white border border-[#3B82F6]/35'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/45 border border-transparent'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#60A5FA]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active profile footer link */}
        {activeProfile && (
          <button
            type="button"
            onClick={() => navigate({ page: 'profile' })}
            className="flex items-center gap-3 p-2.5 rounded-xl glass-button text-start w-full"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
              style={{ background: `linear-gradient(135deg, ${activeAvatar.from}, ${activeAvatar.to})` }}
            >
              {activeProfile.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-100 truncate">{activeProfile.name}</p>
              <p className="text-xs text-slate-400 truncate">
                {activeProfile.maxAgeRating} · {languageLabel(activeProfile.language)}
              </p>
            </div>
          </button>
        )}
      </aside>

      <main className="flex-1 min-w-0 px-8 py-7 max-w-[1440px] mx-auto">{children}</main>
    </div>
  );
};

function languageLabel(lang: string): string {
  if (lang === 'fr') return 'FR';
  if (lang === 'ar') return 'AR';
  return 'EN';
}
