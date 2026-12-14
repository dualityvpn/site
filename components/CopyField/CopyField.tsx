'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { haptic } from '@/lib/telegram/webapp';
import { copyText } from '@/lib/utils/clipboard';
import screen from '@/styles/telegram-screen.module.scss';

type CopyFieldProps = {
  value: string;
  label: string;
  /** Extra class of the field, for a page that shows the value larger (a partner's code on /r). */
  fieldClassName?: string;
  /** The copy button's theme: white on a dark ground (the code's ticket on /r). */
  buttonTheme?: 'black' | 'white';
};

export default function CopyField({ value, label, fieldClassName, buttonTheme = 'black' }: CopyFieldProps) {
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
    <div className={screen.row}>
      <input
        className={clsx(screen.field, fieldClassName)}
        value={value}
        readOnly
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
      />
      <Button
        theme={buttonTheme}
        className={screen.smallButton}
        onClick={copy}
      >
        {copied ? t('copied') : t('copy')}
      </Button>
    </div>
  );
}
