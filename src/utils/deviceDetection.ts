import { DeviceMode } from '../types/streaming';

const TV_USER_AGENT_REGEX =
  /SmartTV|SMART-TV|HbbTV|Tizen|Web0S|webOS|NetCast|BRAVIA|GoogleTV|Android TV|AFT[A-Z0-9]|Fire TV|Roku|Viera|AppleTV|tvOS|Xbox|PlayStation|CrKey|Shield/i;

const MOBILE_OR_TABLET_UA_REGEX =
  /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile Safari/i;

const TABLET_UA_REGEX = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i;

export function detectIsMobileOrTablet(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (TV_USER_AGENT_REGEX.test(ua)) return false;

  const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const width = window.innerWidth;

  if (MOBILE_OR_TABLET_UA_REGEX.test(ua) || TABLET_UA_REGEX.test(ua)) {
    return true;
  }

  // Touchscreens up to 1024px are treated as mobile/tablet (never Smart TV)
  if (hasCoarsePointer && width <= 1100) {
    return true;
  }

  return width < 1024;
}

export function detectDeviceMode(remoteDetected = false): DeviceMode {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';

  // Smartphones and tablets must NEVER receive Smart TV navigation UI
  if (detectIsMobileOrTablet()) {
    return window.innerWidth < 640 ? 'mobile' : 'tablet';
  }

  // Smart TV User-Agent detection
  if (TV_USER_AGENT_REGEX.test(ua)) {
    return 'tv';
  }

  // Remote key detection only promotes to Smart TV on large non-touch displays
  const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
  if (remoteDetected && window.innerWidth >= 1024 && !('ontouchstart' in window && !hasFinePointer)) {
    return 'tv';
  }

  return 'desktop';
}

export function isSmartTvRemoteKey(key: string): boolean {
  return (
    key === 'MediaPlayPause' ||
    key === 'MediaPlay' ||
    key === 'MediaPause' ||
    key === 'MediaFastForward' ||
    key === 'MediaRewind' ||
    key === 'ChannelUp' ||
    key === 'ChannelDown' ||
    key === 'ContextMenu' ||
    key === 'XF86Back' ||
    key === 'BrowserBack'
  );
}
