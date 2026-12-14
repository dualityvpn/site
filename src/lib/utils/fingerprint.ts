export function generateFingerprint(): string {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const screen = typeof window !== 'undefined' ? window.screen : null;

  const components = [
    nav?.userAgent || 'unknown',
    nav?.language || 'unknown',
    screen?.width || 0,
    screen?.height || 0,
    new Date().getTimezoneOffset(),
  ];

  const fingerprint = components.join('-');
  return btoa(fingerprint);
}
