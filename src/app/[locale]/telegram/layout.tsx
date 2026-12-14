import React from 'react';
import type { Metadata } from 'next';

// The Telegram Mini App mode of the site (TELEGRAM_MINI_APP_URL points here).
// Personal screens: never indexed.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function TelegramLayout({ children }: { children: React.ReactNode }) {
  return children;
}
