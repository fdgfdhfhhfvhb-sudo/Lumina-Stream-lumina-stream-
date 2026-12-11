import React from 'react';
import { NavigationShell } from './components/NavigationShell';
import { PinPromptModal } from './components/PinPromptModal';
import { AppProvider, useApp } from './context/AppContext';
import { CatalogPage } from './pages/CatalogPage';
import { DetailsPage } from './pages/DetailsPage';
import { EnterNamePage } from './pages/EnterNamePage';
import { HomePage } from './pages/HomePage';
import { LivePlayerPage } from './pages/LivePlayerPage';
import { LiveTvPage } from './pages/LiveTvPage';
import { OfflinePage } from './pages/OfflinePage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { SplashPage } from './pages/SplashPage';
import { VideoPlayerPage } from './pages/VideoPlayerPage';

const AppRouter: React.FC = () => {
  const { route, activeProfile, isOnline } = useApp();

  const renderPage = () => {
    if (route.page === 'splash') {
      return <SplashPage />;
    }

    if (route.page === 'enter-name' || !activeProfile) {
      return <EnterNamePage />;
    }

    if (route.page === 'player') {
      return <VideoPlayerPage mediaId={route.mediaId} episodeId={route.episodeId} />;
    }

    if (route.page === 'live-player') {
      return <LivePlayerPage channelId={route.channelId} />;
    }

    return (
      <NavigationShell>
        {route.page === 'home' && <HomePage />}
        {route.page === 'search' && <SearchPage />}
        {route.page === 'live-tv' && <LiveTvPage />}
        {route.page === 'series' && <CatalogPage mode="series" />}
        {route.page === 'movies' && <CatalogPage mode="movies" />}
        {route.page === 'watchlist' && <CatalogPage mode="watchlist" />}
        {route.page === 'details' && <DetailsPage mediaId={route.mediaId} />}
        {route.page === 'profile' && <ProfilePage />}
      </NavigationShell>
    );
  };

  return (
    <>
      {renderPage()}
      <PinPromptModal />
      {/* Offline screen appears ONLY when the device actually loses internet connectivity */}
      {!isOnline && <OfflinePage />}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
