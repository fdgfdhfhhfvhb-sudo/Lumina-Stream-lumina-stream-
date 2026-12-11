import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isTvBackKey } from '../utils/deviceDetection';

export const PinPromptModal: React.FC = () => {
  const { activeProfile, pinPromptState, closePinPrompt, t } = useApp();
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (pinPromptState.open) {
      setPinInput('');
      setError(false);
    }
  }, [pinPromptState.open]);

  useEffect(() => {
    if (!pinPromptState.open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (isTvBackKey(e.key, e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        closePinPrompt();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [pinPromptState.open, closePinPrompt]);

  if (!pinPromptState.open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === activeProfile?.parentalPin) {
      const cb = pinPromptState.onSuccess;
      closePinPrompt();
      cb?.();
    } else {
      setError(true);
    }
  };

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm rounded-2xl glass-panel-elevated p-6 relative">
        <button
          type="button"
          data-tv-focusable="true"
          onClick={closePinPrompt}
          className="absolute top-4 end-4 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/60"
          aria-label={t.profile.cancel}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/30 flex items-center justify-center text-[#60A5FA] mb-4">
          <Lock className="w-5 h-5" />
        </div>

        <h2 className="font-display text-xl font-semibold text-white mb-1.5">
          {t.profile.enterPinTitle}
        </h2>
        <p className="text-sm text-slate-400 mb-5">{t.profile.enterPinDesc}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            data-tv-focusable="true"
            data-tv-autofocus="true"
            value={pinInput}
            onChange={(e) => {
              setError(false);
              setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
            }}
            placeholder="••••"
            className="w-full px-4 py-3 rounded-xl bg-[#070A12]/70 border border-slate-700/70 text-center text-2xl tracking-[0.5em] font-mono-tabular text-white focus:outline-none focus:border-[#3B82F6]"
          />

          {error && <p className="text-xs text-rose-400 text-center">{t.profile.wrongPin}</p>}

          <div className="flex items-center gap-3">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={closePinPrompt}
              className="flex-1 py-2.5 px-4 rounded-xl glass-button text-sm font-medium text-slate-200"
            >
              {t.profile.cancel}
            </button>
            <button
              type="submit"
              data-tv-focusable="true"
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-semibold text-white transition-colors"
            >
              {t.profile.unlockBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
