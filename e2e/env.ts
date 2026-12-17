// Example configuration the smoke tests run the site with (the same values as .env.example).
// playwright.config.ts passes it to `next dev`; the tests assert these values, not real ones.
export const EXAMPLE_ENV = {
  NEXT_PUBLIC_GTM_ID: 'GTM-EXAMPLE1',
  NEXT_PUBLIC_APP_STORE_ID: '1234567890',
  NEXT_PUBLIC_ANDROID_PACKAGE: 'com.example.vpn',
  NEXT_PUBLIC_IOS_DOWNLOAD_URL: 'https://example.com/get/ios',
  NEXT_PUBLIC_APP_ONELINK_URL: 'https://example.com/onelink/AbCd',
  NEXT_PUBLIC_ANDROID_APK_URL: 'https://example.com/downloads/app.apk',
  NEXT_PUBLIC_WINDOWS_ZIP_URL: 'https://example.com/downloads/app-windows-x64.zip',
  NEXT_PUBLIC_SIDEQUEST_URL: 'https://example.com/sidequest/app',
  NEXT_PUBLIC_TELEGRAM_BOT_URL: 'https://t.me/example_vpn_bot',
  NEXT_PUBLIC_DNS_LEAK_API_URL: 'https://example.com/dns-leak-api',
  NEXT_PUBLIC_SUPPORT_EMAIL: 'support@example.com',
  NEXT_PUBLIC_APP_DEVELOPER: 'Example Developer',
  ANDROID_CERT_SHA256:
    '00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF',
  APPLE_APP_ID: 'ABCDE12345.com.example.vpn',
} as const;
