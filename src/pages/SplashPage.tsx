import React from 'react';
import { useApp } from '../context/AppContext';

export const SplashPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#070A12]">
      {/* Subtle sapphire atmospheric backdrop glow */}
      <div
        aria-hidden="true"
        className="absolute w-[420px] h-[420px] rounded-full bg-[#2563EB]/20 blur-[120px] pointer-events-none"
      />

      <div className="relative z-10 glass-panel-elevated rounded-3xl px-10 py-12 flex flex-col items-center text-center max-w-sm w-full">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center shadow-xl shadow-blue-950/70 mb-5">
          <span className="font-display text-3xl font-bold text-white">L</span>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-white mb-2">
          {t.brandName}
        </h1>
        <p className="text-sm text-slate-400 mb-8">{t.splashTagline}</p>

        {/* Smooth loading progress bar */}
        <div className="w-40 h-1 rounded-full bg-slate-800/80 overflow-hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] rounded-full animate-[pulse_1.1s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
};
