import React from 'react';
import TelegramMiniApp from '@/components/TelegramMiniApp/TelegramMiniApp';

export default function TelegramMiniAppLayout({ children }: { children: React.ReactNode }) {
  return <TelegramMiniApp>{children}</TelegramMiniApp>;
}
