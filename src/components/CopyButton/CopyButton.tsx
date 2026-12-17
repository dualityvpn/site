'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Button, { type ButtonStyleProps } from '@/ui/Button/Button';
import { haptic } from '@/lib/telegram/webapp';
import { copyText } from '@/lib/utils/clipboard';

type CopyButtonProps = {
  value: string;
  /** What is copied, for screen readers ("Copy IPv4 address"); the visible text is "Copy". */
  label?: string;
  theme?: ButtonStyleProps['theme'];
  className?: string;
};

/** A button that copies `value` and says "Copied" for two seconds. */
export default function CopyButton({ value, label, theme = 'black', className }: CopyButtonProps) {
  const t = useTranslations('TelegramMiniApp.access');
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const ok = await copyText(value);
    haptic(ok ? 'success' : 'error');
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      theme={theme}
      className={className}
      onClick={copy}
      // Once copied, the visible "Copied" is what a screen reader reads.
      aria-label={copied ? undefined : label}
    >
      {copied ? t('copied') : t('copy')}
    </Button>
  );
}
