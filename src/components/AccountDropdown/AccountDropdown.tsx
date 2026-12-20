'use client';

import React, { useState } from 'react';
import { useFloating, offset, flip, shift, useClick, useDismiss, useRole, useInteractions } from '@floating-ui/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useLogOut } from '@/lib/hooks/useProfile';
import Button from '@/ui/Button/Button';
import styles from './AccountDropdown.module.scss';

type AccountDropdownProps = {
  /** The account's e-mail: only its first letter is shown. */
  email: string;
};

export default function AccountDropdown({ email }: AccountDropdownProps) {
  const t = useTranslations('Account.menu');
  const [open, setOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { logOut, isPending: isSigningOut } = useLogOut();

  const { refs, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-end',
    middleware: [offset(8), flip(), shift()],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role]);

  const variants = {
    hidden: { opacity: 0, y: -8 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  };

  return (
    <div className={styles.wrapper}>
      <Button
        theme="black"
        size="xsmall"
        className={styles.trigger}
        ref={refs.setReference}
        {...getReferenceProps()}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('account')}
      >
        <span
          className={styles.initial}
          aria-hidden
        >
          {email.charAt(0).toUpperCase()}
        </span>
        <span className={styles.label}>{t('account')}</span>
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={refs.setFloating}
            {...getFloatingProps()}
            className={styles.dropdown}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            exit={prefersReducedMotion ? undefined : 'exit'}
            variants={variants}
            transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            role="menu"
          >
            <Link
              href="/profile"
              className={styles.item}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {t('profile')}
            </Link>
            <Link
              href="/profile/plans"
              className={styles.item}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {t('plans')}
            </Link>

            <button
              type="button"
              className={clsx(styles.item, styles.logout)}
              role="menuitem"
              disabled={isSigningOut}
              onClick={() => {
                setOpen(false);
                logOut();
              }}
            >
              {isSigningOut ? t('loggingOut') : t('logOut')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
