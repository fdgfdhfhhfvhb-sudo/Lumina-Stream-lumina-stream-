import React, { useState } from 'react';
import { ArrowRight, Globe, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LanguageCode } from '../types/streaming';

export const EnterNamePage: React.FC = () => {
  const { createProfile, navigate, language, setLanguage, t } = useApp();
  const [name, setName] = useState('');
  const [isChild, setIsChild] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(true);
      return;
    }
    createProfile(trimmed, { isChild });
    navigate({ page: 'home' });
  };

  const languages: Array<{ code: LanguageCode; label: string }> = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-5 relative overflow-hidden bg-[#070A12]">
      <div
        aria-hidden="true"
        className="absolute -top-24 start-1/3 w-[520px] h-[520px] rounded-full bg-[#2563EB]/15 blur-[130px] pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-md glass-panel-elevated rounded-3xl p-7 sm:p-9">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center font-display font-bold text-white text-lg">
              L
            </div>
            <span className="font-display text-lg font-bold text-white">{t.brandName}</span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070A12]/60 border border-slate-800">
            <Globe className="w-3.5 h-3.5 text-slate-400 ms-1.5" />
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                data-tv-focusable="true"
                onClick={() => setLanguage(item.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  language === item.code
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2.5">
          {t.enterName.title}
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed mb-6">{t.enterName.subtitle}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <input
              type="text"
              autoFocus
              maxLength={28}
              data-tv-focusable="true"
              data-tv-autofocus="true"
              value={name}
              onChange={(e) => {
                setError(false);
                setName(e.target.value);
              }}
              placeholder={t.enterName.placeholder}
              className="w-full px-4 py-3.5 rounded-xl bg-[#070A12]/75 border border-slate-700/70 text-white placeholder:text-slate-500 text-base focus:outline-none focus:border-[#3B82F6] transition-colors"
            />
            {error && <p className="text-xs text-rose-400 mt-2">{t.enterName.errorEmpty}</p>}
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#070A12]/45 border border-slate-800/80 cursor-pointer hover:border-slate-700 transition-colors">
            <input
              type="checkbox"
              data-tv-focusable="true"
              checked={isChild}
              onChange={(e) => setIsChild(e.target.checked)}
              className="w-4 h-4 accent-[#3B82F6] rounded"
            />
            <span className="text-xs sm:text-sm text-slate-300 flex-1">
              {t.enterName.childModeOption}
            </span>
          </label>

          <button
            type="submit"
            data-tv-focusable="true"
            className="w-full py-3.5 px-5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-950/60 min-h-[48px]"
          >
            <span>{t.enterName.continueBtn}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/70 flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
          <span>{t.enterName.noAccountNote}</span>
        </div>
      </div>
    </div>
  );
};
