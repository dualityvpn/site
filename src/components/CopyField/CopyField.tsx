'use client';

import clsx from 'clsx';
import CopyButton from '@/components/CopyButton/CopyButton';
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
  return (
    <div className={screen.row}>
      <input
        className={clsx(screen.field, fieldClassName)}
        value={value}
        readOnly
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
      />
      <CopyButton
        value={value}
        theme={buttonTheme}
        className={screen.smallButton}
      />
    </div>
  );
}
