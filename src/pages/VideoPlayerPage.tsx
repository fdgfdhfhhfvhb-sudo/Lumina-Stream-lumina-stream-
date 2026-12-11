import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertTriangle,
  ArrowLeft,
  Captions,
  Languages,
  Maximize,
  Minimize,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEDIA_CATALOG } from '../data/catalog';
import { LanguageCode } from '../types/streaming';
import { isTvBackKey } from '../utils/deviceDetection';

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export const VideoPlayerPage: React.FC<{ mediaId?: string; episodeId?: string }> = ({
  mediaId,
  episodeId,
}) => {
  const {
    activeProfile,
    language,
    isTvMode,
    t,
    goBack,
    navigate,
    recordWatchProgress,
    setCustomStreamUrl,
  } = useApp();

  const media = useMemo(
    () => MEDIA_CATALOG.find((m) => m.id === mediaId) || MEDIA_CATALOG[0],
    [mediaId]
  );

  const episodeContext = useMemo(() => {
    if (media.type !== 'series' || !media.seasons) return null;
    for (const season of media.seasons) {
      const idx = season.episodes.findIndex((e) => e.id === episodeId);
      if (idx !== -1) {
        const nextEp =
          season.episodes[idx + 1] ||
          media.seasons.find((s) => s.seasonNumber === season.seasonNumber + 1)?.episodes[0] ||
          null;
        return { episode: season.episodes[idx], nextEpisode: nextEp };
      }
    }
    const firstEp = media.seasons[0]?.episodes[0] || null;
    return firstEp
      ? { episode: firstEp, nextEpisode: media.seasons[0]?.episodes[1] || null }
      : null;
  }, [media, episodeId]);

  const activeEpisode = episodeContext?.episode || null;
  const targetStreamKey = activeEpisode ? activeEpisode.id : media.id;
  const activeStreamUrl =
    activeProfile?.customStreams[targetStreamKey] ||
    activeProfile?.customStreams[media.id] ||
    activeEpisode?.streamUrl ||
    media.streamUrl;

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<number | null>(null);
  const lastSavedAtRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [streamError, setStreamError] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [customUrlInput, setCustomUrlInput] = useState(activeStreamUrl);
  const [resumedBanner, setResumedBanner] = useState<string | null>(null);

  // Quality, Subtitle, and Audio options
  const [qualityLevels, setQualityLevels] = useState<Array<{ index: number; label: string }>>([]);
  const [selectedQuality, setSelectedQuality] = useState<number>(-1);
  const [subtitleLang, setSubtitleLang] = useState<'off' | LanguageCode>('off');
  const [hlsAudioTracks, setHlsAudioTracks] = useState<Array<{ id: number; label: string }>>([]);
  const [selectedAudioId, setSelectedAudioId] = useState<string>(
    media.audioTracks[0]?.id || 'en-orig'
  );
  const [openMenu, setOpenMenu] = useState<'none' | 'settings' | 'subtitles' | 'audio'>('none');

  const savedResumeSeconds = useMemo(() => {
    if (!activeProfile) return 0;
    const match = activeProfile.watchHistory.find((entry) => {
      if (activeEpisode) {
        return entry.mediaId === media.id && entry.episodeId === activeEpisode.id;
      }
      return entry.mediaId === media.id;
    });
    if (!match || match.completed || match.progressSeconds < 5) return 0;
    return match.progressSeconds;
  }, [activeProfile, media.id, activeEpisode]);

  const scheduleHideControls = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) {
      window.clearTimeout(controlsTimerRef.current);
    }
    controlsTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
        setOpenMenu('none');
      }
    }, 3400);
  }, []);

  // Load HLS or MP4 stream
  const loadStream = useCallback(
    (url: string) => {
      const video = videoRef.current;
      if (!video) return;

      setStreamError(false);
      setIsBuffering(true);
      setQualityLevels([]);
      setSelectedQuality(-1);
      setHlsAudioTracks([]);

      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }

      const isHls = url.toLowerCase().includes('.m3u8');

      if (isHls && Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true });
        hlsRef.current = hls;
        hls.loadSource(url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
          const levels = data.levels.map((lvl, idx) => ({
            index: idx,
            label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
          }));
          setQualityLevels(levels);
          setIsBuffering(false);
          if (savedResumeSeconds > 0) {
            video.currentTime = savedResumeSeconds;
            setResumedBanner(formatTime(savedResumeSeconds));
            window.setTimeout(() => setResumedBanner(null), 4000);
          }
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, (_evt, data) => {
          setHlsAudioTracks(
            data.audioTracks.map((tr, idx) => ({
              id: idx,
              label: tr.name || tr.lang || `Track ${idx + 1}`,
            }))
          );
        });

        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (data.fatal) {
            setStreamError(true);
            setIsBuffering(false);
          }
        });
      } else {
        video.src = url;
        video.load();
      }
    },
    [savedResumeSeconds]
  );

  useEffect(() => {
    setCustomUrlInput(activeStreamUrl);
    loadStream(activeStreamUrl);

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (controlsTimerRef.current) {
        window.clearTimeout(controlsTimerRef.current);
      }
    };
  }, [activeStreamUrl, loadStream]);

  // Persist playback progress ONLY once actual playback occurs
  const persistProgress = useCallback(
    (timeSec: number, totalSec: number) => {
      if (timeSec < 0.5 || totalSec <= 0) return;
      const completed = timeSec / totalSec >= 0.95;
      recordWatchProgress({
        mediaId: media.id,
        episodeId: activeEpisode?.id,
        seasonNumber: activeEpisode?.seasonNumber,
        episodeNumber: activeEpisode?.episodeNumber,
        progressSeconds: Math.floor(timeSec),
        durationSeconds: Math.floor(totalSec),
        completed,
        lastWatchedAt: new Date().toISOString(),
      });
    },
    [media.id, activeEpisode, recordWatchProgress]
  );

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      const next = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
      video.currentTime = next;
      setCurrentTime(next);
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    scheduleHideControls();
  }, [scheduleHideControls]);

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
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Auto-focus inside open player popover in TV mode
  useEffect(() => {
    if (!isTvMode || openMenu === 'none') return;
    const frame = window.requestAnimationFrame(() => {
      const popover = document.querySelector<HTMLElement>('[data-tv-player-popover="true"]');
      const firstBtn = popover?.querySelector<HTMLElement>('[data-tv-focusable="true"]');
      firstBtn?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isTvMode, openMenu]);

  // Keyboard & Smart TV Remote playback shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target?.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range';
      if (isTextInput) return;

      if (isTvMode) {
        scheduleHideControls();
      }

      // Close open popover menu first on Back/Escape instead of leaving the player
      if (openMenu !== 'none' && isTvBackKey(e.key, e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenu('none');
        return;
      }

      if (e.key === ' ' || e.key === 'k' || e.key === 'MediaPlayPause') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'MediaPlay') {
        e.preventDefault();
        videoRef.current?.play().catch(() => {});
      } else if (e.key === 'MediaPause') {
        e.preventDefault();
        videoRef.current?.pause();
      } else if (e.key === 'MediaFastForward') {
        e.preventDefault();
        seekBy(10);
      } else if (e.key === 'MediaRewind') {
        e.preventDefault();
        seekBy(-10);
      } else if (!isTvMode && e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(10);
      } else if (!isTvMode && e.key === 'ArrowLeft') {
        e.preventDefault();
        seekBy(-10);
      } else if (isTvMode && !showControls && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        e.stopPropagation();
        seekBy(e.key === 'ArrowRight' ? 10 : -10);
      } else if (isTvMode && !showControls && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        e.stopPropagation();
        scheduleHideControls();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape' && !document.fullscreenElement && !isTvMode) {
        e.preventDefault();
        goBack();
      }
    };

    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [
    isTvMode,
    showControls,
    openMenu,
    scheduleHideControls,
    togglePlay,
    seekBy,
    toggleMute,
    toggleFullscreen,
    goBack,
  ]);

  const handleQualityChange = (levelIndex: number) => {
    setSelectedQuality(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
    setOpenMenu('none');
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setOpenMenu('none');
  };

  const handleAudioChange = (trackId: string, hlsIdx?: number) => {
    setSelectedAudioId(trackId);
    if (hlsRef.current && hlsIdx !== undefined) {
      hlsRef.current.audioTrack = hlsIdx;
    }
    setOpenMenu('none');
  };

  const activeSubtitleCue = useMemo(() => {
    if (subtitleLang === 'off') return null;
    const track = media.subtitles.find((s) => s.lang === subtitleLang);
    if (!track) return null;
    const loopSec = currentTime % 22;
    return track.cues.find((c) => loopSec >= c.start && loopSec <= c.end)?.text || null;
  }, [subtitleLang, media.subtitles, currentTime]);

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customUrlInput.trim();
    if (!cleaned) return;
    setCustomStreamUrl(targetStreamKey, cleaned);
    loadStream(cleaned);
  };

  const displayTitle = activeEpisode
    ? `${media.title[language]} — ${t.home.episodeShort
        .replace('{s}', String(activeEpisode.seasonNumber))
        .replace('{e}', String(activeEpisode.episodeNumber))}: ${activeEpisode.title[language]}`
    : media.title[language];

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onTouchStart={scheduleHideControls}
      className="relative w-full h-screen bg-black overflow-hidden select-none flex items-center justify-center"
    >
      <video
        ref={videoRef}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onLoadedMetadata={() => {
          const video = videoRef.current;
          if (!video) return;
          setDuration(video.duration || media.durationMinutes * 60);
          setIsBuffering(false);
          if (savedResumeSeconds > 0 && !hlsRef.current) {
            video.currentTime = savedResumeSeconds;
            setResumedBanner(formatTime(savedResumeSeconds));
            window.setTimeout(() => setResumedBanner(null), 4000);
          }
          video.play().catch(() => {});
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
          const video = videoRef.current;
          if (video) {
            persistProgress(Math.max(1, video.currentTime), video.duration || media.durationMinutes * 60);
          }
        }}
        onPause={() => {
          setIsPlaying(false);
          const video = videoRef.current;
          if (video) {
            persistProgress(video.currentTime, video.duration || media.durationMinutes * 60);
          }
        }}
        onTimeUpdate={() => {
          const video = videoRef.current;
          if (!video) return;
          setCurrentTime(video.currentTime);
          if (video.duration) setDuration(video.duration);
          const now = Date.now();
          if (now - lastSavedAtRef.current > 4000) {
            lastSavedAtRef.current = now;
            persistProgress(video.currentTime, video.duration || media.durationMinutes * 60);
          }
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onError={() => {
          setStreamError(true);
          setIsBuffering(false);
        }}
        className="w-full h-full object-contain"
      />

      {/* Active Subtitles Overlay */}
      {activeSubtitleCue && !streamError && (
        <div className="absolute bottom-24 inset-x-4 flex justify-center pointer-events-none z-20">
          <p className="px-4 py-2 rounded-xl bg-black/75 backdrop-blur-md text-white text-sm sm:text-base font-medium text-center max-w-2xl">
            {activeSubtitleCue}
          </p>
        </div>
      )}

      {/* Resumed Toast */}
      {resumedBanner && (
        <div className="absolute top-20 start-6 z-30 glass-panel px-4 py-2 rounded-xl text-xs font-medium text-[#60A5FA]">
          {t.player.resumedFrom.replace('{time}', resumedBanner)}
        </div>
      )}

      {/* Buffering Spinner */}
      {isBuffering && !streamError && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-12 h-12 rounded-full border-2 border-[#3B82F6]/30 border-t-[#3B82F6] animate-spin" />
        </div>
      )}

      {/* Graceful Stream Error Recovery Overlay */}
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
                  {t.player.errorTitle}
                </h2>
                <p className="text-xs text-slate-400">{displayTitle}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{t.player.errorDesc}</p>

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
                {t.player.backToDetails}
              </button>
              <button
                type="button"
                data-tv-focusable="true"
                data-tv-autofocus="true"
                onClick={() => loadStream(activeStreamUrl)}
                className="px-4 py-2.5 rounded-xl glass-button text-xs font-semibold text-[#60A5FA] flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.player.retry}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Glass Header Controls */}
      <div
        className={`absolute inset-x-0 top-0 z-20 p-4 sm:p-6 bg-gradient-to-b from-black/85 via-black/40 to-transparent transition-opacity duration-200 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={goBack}
              className="w-11 h-11 rounded-xl glass-button flex items-center justify-center text-white shrink-0"
              aria-label={t.player.backToDetails}
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {displayTitle}
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {media.quality} · {t.player.shortcutsHint}
              </p>
            </div>
          </div>

          {episodeContext?.nextEpisode && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() =>
                navigate({
                  page: 'player',
                  mediaId: media.id,
                  episodeId: episodeContext.nextEpisode!.id,
                })
              }
              className="px-4 py-2.5 rounded-xl glass-button text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>{t.player.nextEpisode}</span>
              <SkipForward className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Glass Playback Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-200 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-col gap-3">
          {/* Seek Bar */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-slate-200 w-14 text-end">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              data-tv-focusable="true"
              min={0}
              max={duration || 100}
              step={0.5}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => {
                const nextTime = Number(e.target.value);
                if (videoRef.current) videoRef.current.currentTime = nextTime;
                setCurrentTime(nextTime);
                scheduleHideControls();
              }}
              aria-label="Seek timeline"
              className="flex-1 h-1.5 accent-[#3B82F6] cursor-pointer"
            />
            <span className="text-xs font-mono-tabular text-slate-400 w-14">
              {formatTime(duration)}
            </span>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                data-tv-autofocus="true"
                onClick={togglePlay}
                className="w-11 h-11 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white flex items-center justify-center transition-colors"
                aria-label={isPlaying ? t.player.pause : t.player.play}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ms-0.5" />}
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => seekBy(-10)}
                className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
                aria-label="-10s"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => seekBy(10)}
                className="w-11 h-11 rounded-xl glass-button text-white flex items-center justify-center"
                aria-label="+10s"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 ms-1">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={toggleMute}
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
                  className="hidden sm:block w-24 h-1.5 accent-[#3B82F6] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 relative">
              {/* Subtitles Popover */}
              <div className="relative">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setOpenMenu((m) => (m === 'subtitles' ? 'none' : 'subtitles'))}
                  className={`h-11 px-3 rounded-xl glass-button text-xs font-medium flex items-center gap-1.5 ${
                    subtitleLang !== 'off' ? 'text-[#60A5FA]' : 'text-white'
                  }`}
                >
                  <Captions className="w-4 h-4" />
                  <span className="hidden md:inline">{t.player.subtitles}</span>
                </button>
                {openMenu === 'subtitles' && (
                  <div
                    data-tv-modal="true"
                    data-tv-player-popover="true"
                    className="absolute bottom-14 end-0 w-44 glass-panel-elevated rounded-2xl p-2 flex flex-col gap-1 z-30"
                  >
                    <button
                      type="button"
                      data-tv-focusable="true"
                      onClick={() => {
                        setSubtitleLang('off');
                        setOpenMenu('none');
                      }}
                      className={`px-3 py-2 rounded-xl text-xs text-start ${
                        subtitleLang === 'off' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      {t.player.subtitlesOff}
                    </button>
                    {media.subtitles.map((sub) => (
                      <button
                        key={sub.lang}
                        type="button"
                        data-tv-focusable="true"
                        onClick={() => {
                          setSubtitleLang(sub.lang);
                          setOpenMenu('none');
                        }}
                        className={`px-3 py-2 rounded-xl text-xs text-start ${
                          subtitleLang === sub.lang
                            ? 'bg-[#2563EB] text-white'
                            : 'text-slate-300 hover:bg-slate-800/70'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Audio Track Popover */}
              <div className="relative">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setOpenMenu((m) => (m === 'audio' ? 'none' : 'audio'))}
                  className="h-11 px-3 rounded-xl glass-button text-xs font-medium text-white flex items-center gap-1.5"
                >
                  <Languages className="w-4 h-4" />
                  <span className="hidden md:inline">{t.player.audio}</span>
                </button>
                {openMenu === 'audio' && (
                  <div
                    data-tv-modal="true"
                    data-tv-player-popover="true"
                    className="absolute bottom-14 end-0 w-52 glass-panel-elevated rounded-2xl p-2 flex flex-col gap-1 z-30"
                  >
                    {hlsAudioTracks.length > 0
                      ? hlsAudioTracks.map((tr) => (
                          <button
                            key={tr.id}
                            type="button"
                            data-tv-focusable="true"
                            onClick={() => handleAudioChange(String(tr.id), tr.id)}
                            className={`px-3 py-2 rounded-xl text-xs text-start ${
                              selectedAudioId === String(tr.id)
                                ? 'bg-[#2563EB] text-white'
                                : 'text-slate-300 hover:bg-slate-800/70'
                            }`}
                          >
                            {tr.label}
                          </button>
                        ))
                      : media.audioTracks.map((tr) => (
                          <button
                            key={tr.id}
                            type="button"
                            data-tv-focusable="true"
                            onClick={() => handleAudioChange(tr.id)}
                            className={`px-3 py-2 rounded-xl text-xs text-start ${
                              selectedAudioId === tr.id
                                ? 'bg-[#2563EB] text-white'
                                : 'text-slate-300 hover:bg-slate-800/70'
                            }`}
                          >
                            {tr.label}
                          </button>
                        ))}
                  </div>
                )}
              </div>

              {/* Speed & Quality Popover */}
              <div className="relative">
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={() => setOpenMenu((m) => (m === 'settings' ? 'none' : 'settings'))}
                  className="h-11 px-3 rounded-xl glass-button text-xs font-medium text-white flex items-center gap-1.5"
                >
                  <Settings className="w-4 h-4" />
                  <span className="font-mono-tabular">{playbackSpeed}x</span>
                </button>
                {openMenu === 'settings' && (
                  <div
                    data-tv-modal="true"
                    data-tv-player-popover="true"
                    className="absolute bottom-14 end-0 w-56 glass-panel-elevated rounded-2xl p-3 flex flex-col gap-3 z-30"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                        {t.player.speed}
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((sp) => (
                          <button
                            key={sp}
                            type="button"
                            data-tv-focusable="true"
                            onClick={() => handleSpeedChange(sp)}
                            className={`py-1.5 rounded-lg text-xs font-mono-tabular ${
                              playbackSpeed === sp
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-slate-800/60 text-slate-300 hover:text-white'
                            }`}
                          >
                            {sp}x
                          </button>
                        ))}
                      </div>
                    </div>

                    {qualityLevels.length > 0 && (
                      <div>
                        <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                          {t.player.quality}
                        </p>
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            data-tv-focusable="true"
                            onClick={() => handleQualityChange(-1)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs text-start ${
                              selectedQuality === -1
                                ? 'bg-[#2563EB] text-white'
                                : 'text-slate-300 hover:bg-slate-800/60'
                            }`}
                          >
                            {t.player.autoQuality}
                          </button>
                          {qualityLevels.map((lvl) => (
                            <button
                              key={lvl.index}
                              type="button"
                              data-tv-focusable="true"
                              onClick={() => handleQualityChange(lvl.index)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs text-start font-mono-tabular ${
                                selectedQuality === lvl.index
                                  ? 'bg-[#2563EB] text-white'
                                  : 'text-slate-300 hover:bg-slate-800/60'
                              }`}
                            >
                              {lvl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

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
      </div>
    </div>
  );
};
