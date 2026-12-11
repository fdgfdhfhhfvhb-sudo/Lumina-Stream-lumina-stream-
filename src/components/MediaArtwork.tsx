import React, { useState } from 'react';
import { MediaItem } from '../types/streaming';

interface MediaArtworkProps {
  item: MediaItem;
  variant: 'poster' | 'backdrop';
  title: string;
  className?: string;
}

export const MediaArtwork: React.FC<MediaArtworkProps> = ({
  item,
  variant,
  title,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = variant === 'backdrop' ? item.backdropAsset || item.posterAsset : item.posterAsset;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  const { from, via, to, accent, motif } = item.posterTheme;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(155deg, ${from} 0%, ${via} 52%, ${to} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 400 540"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-55"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${item.id}-${variant}`} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={to} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="540" fill={`url(#glow-${item.id}-${variant})`} />
        {motif === 'orbital' && (
          <g stroke={accent} strokeOpacity="0.35" fill="none">
            <circle cx="200" cy="210" r="118" strokeWidth="1.2" />
            <ellipse cx="200" cy="210" rx="175" ry="52" transform="rotate(-18 200 210)" strokeWidth="1" />
            <circle cx="200" cy="210" r="46" fill={accent} fillOpacity="0.16" />
          </g>
        )}
        {motif === 'prism' && (
          <g stroke={accent} strokeOpacity="0.35" fill="none">
            <polygon points="200,85 320,310 80,310" strokeWidth="1.4" fill={accent} fillOpacity="0.08" />
            <line x1="200" y1="85" x2="200" y2="390" strokeWidth="1" />
            <line x1="40" y1="260" x2="360" y2="260" strokeWidth="0.7" />
          </g>
        )}
        {motif === 'pulse' && (
          <g stroke={accent} strokeOpacity="0.34" fill="none">
            <circle cx="200" cy="220" r="56" strokeWidth="1.2" />
            <circle cx="200" cy="220" r="102" strokeWidth="0.9" />
            <circle cx="200" cy="220" r="148" strokeWidth="0.6" />
          </g>
        )}
        {motif === 'dune' && (
          <g fill={accent} fillOpacity="0.12" stroke={accent} strokeOpacity="0.28">
            <path d="M0,330 Q130,250 240,310 T400,285 L400,540 L0,540 Z" />
            <path d="M0,390 Q160,330 280,380 T400,360 L400,540 L0,540 Z" />
          </g>
        )}
        {(motif === 'noir' || motif === 'horizon' || motif === 'abyss' || motif === 'alpine') && (
          <g stroke={accent} strokeOpacity="0.28" fill="none">
            <line x1="0" y1="290" x2="400" y2="290" strokeWidth="1" />
            <rect x="135" y="135" width="130" height="190" strokeWidth="1.1" fill={accent} fillOpacity="0.08" />
            <line x1="200" y1="80" x2="200" y2="410" strokeWidth="0.6" />
          </g>
        )}
      </svg>

      {variant === 'poster' && (
        <div className="absolute inset-x-4 bottom-5 flex flex-col gap-1 pointer-events-none">
          <span className="text-[11px] font-mono-tabular tracking-widest text-slate-300/80 uppercase">
            {item.year}
          </span>
          <span className="font-display text-lg font-semibold leading-tight text-white drop-shadow-md">
            {title}
          </span>
        </div>
      )}
    </div>
  );
};
