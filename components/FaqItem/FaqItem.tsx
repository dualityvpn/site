'use client';

import React from 'react';
import { useId, useState } from 'react';
import clsx from 'clsx';
import styles from './FaqItem.module.scss';

type FaqItemProps = {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

export default function FaqItem({ title, children, defaultOpen = false, className }: FaqItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={clsx(styles.item, open && styles.open, className)}>
      <button
        type="button"
        className={styles.header}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
      >
        <div className={styles.title}>{title}</div>
        <span
          aria-hidden
          className={styles.plus}
        />
      </button>

      <div
        id={contentId}
        className={styles.body}
      >
        {children}
      </div>
    </div>
  );
}
