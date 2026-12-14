export const DEVICES = ['apple', 'android', 'microsoft', 'ios', 'firefox', 'chrome', 'apple-tv', 'android-tv'] as const;

export type Device = (typeof DEVICES)[number];

// Keys match the platform names of the Download translations.
export type Platform = 'macOs' | 'windows' | 'ios' | 'android' | 'other';

/** The visitor's platform from the browser (iPadOS reports itself as a Mac: told apart by touch). */
export function detectPlatform(): Platform {
  if (typeof window === 'undefined') return 'other';

  const ua = navigator.userAgent.toLowerCase();
  const platform = navigator.platform?.toLowerCase() || '';

  // Check for iOS (including iPad on iOS 13+)
  if (/iphone|ipad|ipod/.test(ua) || (platform === 'macintel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }

  // Check for Android
  if (/android/.test(ua)) {
    return 'android';
  }

  // Check for Mac
  if (/macintosh|mac os x/.test(ua) || platform.includes('mac')) {
    return 'macOs';
  }

  // Check for Windows
  if (/windows|win32|win64/.test(ua) || platform.includes('win')) {
    return 'windows';
  }

  return 'other';
}
