import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize,
  Minimize,
  RefreshCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LIVE_CHANNELS } from '../data/catalog';
import { isTvBackKey } from '../utils/deviceDetection';
import { isRatingAllowed } from '../utils/storage';

export const LivePlayerPage: React.FC<{ channelId?: string }> = ({ channelId }) => {
  const { activeProfile, language, isTvMode, t, goBack, navigate, setCustomStreamUrl } = useApp();

  const availableChannels = useMemo(() => {
    if (!activeProfile?.isChild) return LIVE_CHANNELS;
    return LIVE_CHANNELS.filter((ch) => isRatingAllowed(ch.ageRating, activeProfile.maxAgeRating));
  }, [activeProfile]);

  const currentChannel = useMemo(
    () =>
      availableChannels.find((c) => c.id === channelId) ||
      availableChannels[0] ||
      LIVE_CHANNELS[0],
    [availableChannels, channelId]
  );

  const activeStreamUrl =
    activeProfile?.customStreams[currentChannel.id] || currentChannel.streamUrl;

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [customUrlInput, setCustomUrlInput] = useState(activeStreamUrl);

  const loadChannelStream = useCallback((url: string) => {
    const video = videoRef.current;
    if (!video) return;
    setStreamError(false);
    setIsBuffering(true);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (url.toLowerCase().includes('.m3u8') && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setStreamError(true);
          setIsBuffering(false);
        }
      });
    } else {
      video.src = url;
      video.load();
    }
  }, []);

  useEffect(() => {
    setCustomUrlInput(activeStreamUrl);
    loadChannelStream(activeStreamUrl);
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [activeStreamUrl, loadChannelStream]);

  const switchChannelByOffset = useCallback(
    (offset: number) => {
      const idx = availableChannels.findIndex((c) => c.id === currentChannel.id);
      if (idx === -1 || availableChannels.length === 0) return;
      const nextIdx = (idx + offset + availableChannels.length) % availableChannels.length;
      navigate({ page: 'live-player', channelId: availableChannels[nextIdx].id });
    },
    [availableChannels, currentChannel.id, navigate]
  );

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Auto-focus active channel when channel drawer opens in TV mode
  useEffect(() => {
    if (!isTvMode || !drawerOpen) return;
    const frame = window.requestAnimationFrame(() => {
      const drawer = document.querySelector<HTMLElement>('[data-tv-live-drawer="true"]');
      const preferred =
        drawer?.querySelector<HTMLElement>('[data-tv-autofocus="true"]') ||
        drawer?.querySelector<HTMLElement>('[data-tv-focusable="true"]');
      preferred?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isTvMode, drawerOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target?.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range';
      if (isTextInput) return;

      if (drawerOpen && isTvBackKey(e.key, e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        setDrawerOpen(false);
        return;
      }

      if (e.key === 'ChannelUp' || e.key === 'PageUp' || e.keyCode === 427) {
        e.preventDefault();
        switchChannelByOffset(1);
      } else if (e.key === 'ChannelDown' || e.key === 'PageDown' || e.keyCode === 428) {
        e.preventDefault();
        switchChannelByOffset(-1);
      } else if (e.key === 'm' || e.key === 'M') {
        if (videoRef.current) {
          videoRef.current.muted = !videoRef.current.muted;
          setIsMuted(videoRef.current.muted);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'Escape' && !document.fullscreenElement && !isTvMode) {
        goBack();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [drawerOpen, isTvMode, switchChannelByOffset, toggleFullscreen, goBack]);

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customUrlInput.trim();
    if (!cleaned) return;
    setCustomStreamUrl(currentChannel.id, cleaned);
    loadChannelStream(cleaned);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center"
    >
      <video
        ref={videoRef}
        playsInline
        loop
        onLoadedMetadata={() => {
          setIsBuffering(false);
          videoRef.current?.play().catch(() => {});
        }}
        onCanPlay={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        onError={() => {
          setStreamError(true);
          setIsBuffering(false);
        }}
        className="w-full h-full object-contain"
      />

      {isBuffering && !streamError && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-12 h-12 rounded-full border-2 border-[#3B82F6]/30 border-t-[#3B82F6] animate-spin" />
        </div>
      )}

      {/* Unavailable Live Stream Recovery */}
      {streamError && (
        <div
          data-tv-modal="true"
          className="absolute inset-0 z-30 flex items-center justify-center p-5 bg-[#070A12]/90 backdrop-blur-md"
        >
          <div className="w-full max-w-lg glass-panel-elevated rounded-3xl p-7 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {t.liveTv.streamUnavailable}
                </h2>
                <p className="text-xs text-slate-400">{currentChannel.name[language]}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300">{t.liveTv.streamUnavailableDesc}</p>

            <form onSubmit={handleApplyCustomUrl} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                data-tv-focusable="true"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                placeholder={t.player.urlPlaceholder}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070A12]/80 border border-slate-700 text-xs text-white focus:outline-none focus:border-[#3B82F6]"
              />
              <button
                type="submit"
                data-tv-focusable="true"
                className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-xs font-semibold text-white whitespace-nowrap"
              >
                {t.player.applyUrl}
              </button>
            </form>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={goBack}
                className="px-4 py-2.5 rounded-xl glass-button text-xs font-medium text-slate-200"
              >
                {t.nav.back}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                data-tv-autofocus="true"
                onClick={() => loadChannelStream(activeStreamUrl)}
                className="px-4 py-2.5 rounded-xl glass-button text-xs font-semibold text-[#60A5FA] flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.liveTv.retryStream}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Live Channel Info Overlay */}
      <div className="absolute inset-x-0 top-0 z-20 p-4 sm:p-6 bg-gradient-to-b from-black/85 via-black/40 to-transparent">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={goBack}
              className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center shrink-0"
              aria-label={t.nav.back}
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
            </button>

            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white border border-white/15 shrink-0"
              style={{ background: `linear-gradient(135deg, ${currentChannel.logoTheme.bg}, #070A12)` }}
            >
              {currentChannel.logoTheme.code}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono-tabular">
                <span className="text-slate-300">
                  {t.liveTv.channelNumber.replace('{n}', currentChannel.number)}
                </span>
                <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  {t.liveTv.liveBadge}
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {currentChannel.name[language]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => setDrawerOpen((v) => !v)}
            className="px-4 py-2.5 rounded-xl glass-button text-xs font-semibold text-white flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <List className="w-4 h-4" />
            <span>{t.liveTv.switchChannel}</span>
          </button>
        </div>
      </div>

      {/* Bottom Live Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => switchChannelByOffset(-1)}
              className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
              aria-label="Previous channel"
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => switchChannelByOffset(1)}
              className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
              aria-label="Next channel"
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" />
            </button>

            <div className="flex items-center gap-2 ms-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => {
                  if (!videoRef.current) return;
                  videoRef.current.muted = !videoRef.current.muted;
                  setIsMuted(videoRef.current.muted);
                }}
                className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
                aria-label={isMuted ? t.player.unmute : t.player.mute}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (videoRef.current) {
                    videoRef.current.volume = v;
                    videoRef.current.muted = v === 0;
                  }
                  setIsMuted(v === 0);
                }}
                aria-label="Volume"
                className="hidden sm:block w-24 h-1.5 accent-[#3B82F6]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 hidden md:inline">
              {currentChannel.programTitle[language]}
            </span>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={toggleFullscreen}
              className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
              aria-label={isFullscreen ? t.player.exitFullscreen : t.player.fullscreen}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Channel Switcher Glass Drawer */}
      {drawerOpen && (
        <aside
          data-tv-modal="true"
          data-tv-live-drawer="true"
          className="absolute inset-y-0 end-0 z-30 w-full max-w-xs glass-panel-elevated border-s border-slate-800 p-5 flex flex-col gap-4 overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              {t.liveTv.switchChannel}
            </h2>
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => setDrawerOpen(false)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {availableChannels.map((ch) => {
              const active = ch.id === currentChannel.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-tv-focusable="true"
                  data-tv-autofocus={active ? 'true' : undefined}
                  onClick={() => {
                    navigate({ page: 'live-player', channelId: ch.id });
                    setDrawerOpen(false);
                  }}
                  className={`p-3 rounded-2xl text-start flex items-center gap-3 transition-colors ${
                    active
                      ? 'bg-[#2563EB]/25 border border-[#3B82F6]/50 text-white'
                      : 'glass-button text-slate-300'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-[11px] text-white shrink-0"
                    style={{ background: `linear-gradient(135deg, ${ch.logoTheme.bg}, #070A12)` }}
                  >
                    {ch.logoTheme.code}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono-tabular text-slate-400">
                      {t.liveTv.channelNumber.replace('{n}', ch.number)}
                    </div>
                    <div className="text-sm font-semibold truncate text-white">
                      {ch.name[language]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
};
