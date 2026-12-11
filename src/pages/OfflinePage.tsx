import React, { useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OfflinePage: React.FC = () => {
  const { t, verifyConnectivity } = useApp();
  const [checking, setChecking] = useState(false);
  const [stillOfflineMsg, setStillOfflineMsg] = useState(false);

  const handleRetry = async () => {
    setChecking(true);
    setStillOfflineMsg(false);
    const connected = await verifyConnectivity();
    setChecking(false);
    if (!connected) {
      setStillOfflineMsg(true);
    }
  };

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#070A12]/95 backdrop-blur-xl"
    >
      <div className="w-full max-w-md glass-panel-elevated rounded-3xl p-8 flex flex-col items-center text-center">
        {/* Glassmorphism Offline Illustration */}
        <div className="relative w-20 h-20 rounded-2xl bg-[#2563EB]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#60A5FA] mb-6">
          <WifiOff className="w-9 h-9" />
        </div>

        <h1 className="font-display text-2xl font-bold text-white mb-2">{t.offline.title}</h1>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">{t.offline.message}</p>

        <button
          type="button"
          data-tv-focusable="true"
          data-tv-autofocus="true"
          onClick={handleRetry}
          disabled={checking}
          className="w-full py-3.5 px-5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors min-h-[48px]"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? t.offline.checking : t.offline.retryBtn}</span>
        </button>

        {stillOfflineMsg && (
          <p className="text-xs text-rose-400 mt-3">{t.offline.stillOffline}</p>
        )}

        <p className="text-xs text-slate-500 mt-5">{t.offline.autoRestoreNote}</p>
      </div>
    </div>
  );
};
