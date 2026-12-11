import { DeviceMode } from '../types/streaming';

const TV_USER_AGENT_REGEX =
  /SmartTV|SMART-TV|HbbTV|Tizen|Web0S|webOS|NetCast|BRAVIA|GoogleTV|Google TV|Android TV|ADT-[A-Z0-9]|MiBOX|VIDAA|Hisense|Viera|Vizio|Aquos|Philips|NetTV|AppleTV|Apple TV|tvOS|AFT[A-Z0-9]|Fire TV|Roku|Xbox|PlayStation|CrKey|Shield|Opera TV|CE-HTML|InettvBrowser/i;

const MOBILE_OR_TABLET_UA_REGEX =
  /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile Safari/i;

const TABLET_UA_REGEX = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i;

export function detectIsMobileOrTablet(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';

  // Dedicated Smart TV platforms are never classified as smartphones or tablets
  if (TV_USER_AGENT_REGEX.test(ua)) return false;

  // Explicit smartphone or tablet User-Agent strings
  if (MOBILE_OR_TABLET_UA_REGEX.test(ua) || TABLET_UA_REGEX.test(ua)) {
    return true;
  }

  // iPadOS 13+ often reports a Macintosh User-Agent with multi-touch points
  const maxTouchPoints = navigator.maxTouchPoints ?? 0;
  if (navigator.platform === 'MacIntel' && maxTouchPoints > 1) {
    return true;
  }

  // Touch-primary devices without hover capability (phones & large tablets like iPad Pro / Galaxy Tab Ultra)
  const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const hasHover = window.matchMedia?.('(hover: hover)').matches ?? true;
  if (hasCoarsePointer && !hasHover && maxTouchPoints > 0) {
    return true;
  }

  const width = window.innerWidth;
  if (hasCoarsePointer && width <= 1280) {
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
  const isTouchPrimary =
    (window.matchMedia?.('(pointer: coarse)').matches ?? false) && !hasFinePointer;
  if (remoteDetected && window.innerWidth >= 1024 && !isTouchPrimary) {
    return 'tv';
  }

  return 'desktop';
}

export function isSmartTvRemoteKey(key: string, keyCode?: number): boolean {
  if (
    key === 'MediaPlayPause' ||
    key === 'MediaPlay' ||
    key === 'MediaPause' ||
    key === 'MediaStop' ||
    key === 'MediaFastForward' ||
    key === 'MediaRewind' ||
    key === 'MediaTrackNext' ||
    key === 'MediaTrackPrevious' ||
    key === 'ChannelUp' ||
    key === 'ChannelDown' ||
    key === 'ContextMenu' ||
    key === 'XF86Back' ||
    key === 'BrowserBack' ||
    key === 'GoBack' ||
    key === 'Select' ||
    key === 'DPAD_CENTER' ||
    key === 'ColorF0Red' ||
    key === 'ColorF1Green' ||
    key === 'ColorF2Yellow' ||
    key === 'ColorF3Blue' ||
    key === 'Info' ||
    key === 'Guide'
  ) {
    return true;
  }

  // Legacy Samsung Tizen / LG webOS / Android TV WebView keyCodes
  if (
    keyCode !== undefined &&
    (keyCode === 10009 || // Tizen Return
      keyCode === 461 || // webOS Back
      keyCode === 415 || // Play
      keyCode === 19 || // Pause
      keyCode === 413 || // Stop
      keyCode === 412 || // Rewind
      keyCode === 417 || // FastForward
      keyCode === 427 || // ChannelUp
      keyCode === 428 || // ChannelDown
      keyCode === 457) // Info
  ) {
    return true;
  }

  return false;
}

export function isTvBackKey(key: string, keyCode?: number): boolean {
  return (
    key === 'Escape' ||
    key === 'XF86Back' ||
    key === 'BrowserBack' ||
    key === 'GoBack' ||
    keyCode === 10009 ||
    keyCode === 461
  );
}

export function isTvSelectKey(key: string, keyCode?: number): boolean {
  return key === 'Select' || key === 'DPAD_CENTER' || keyCode === 23;
}
