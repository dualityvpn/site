'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  useFloating,
  offset,
  flip,
  shift,
  size,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
} from '@floating-ui/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSignOut } from '@/lib/hooks/useProfile';
import styles from './AccountDropdown.module.scss';
import clsx from 'clsx';
import Button from '@/ui/Button/Button';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

type AccountDropdownProps = {
  label: string;
};

export default function AccountDropdown({ label }: AccountDropdownProps) {
  const t = useTranslations('Account.menu');
  const [open, setOpen] = useState(false);
  const [floatingWidth, setFloatingWidth] = useState<number | undefined>(undefined);
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
  const { mutate: signOut, isPending: isSigningOut } = useSignOut();

  const { refs, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-end',
    middleware: [
      offset(8),
      flip(),
      shift(),
      size({
        apply({ rects }) {
          setFloatingWidth(rects.reference.width);
        },
      }),
    ],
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
        theme={'white'}
        className={styles.trigger}
        ref={refs.setReference}
        {...getReferenceProps()}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className={styles.label}>{label}</span>
        <div className={styles.iconContainer}>
          <img
            className={styles.icon}
            src={'/assets/icons/account-icon.svg'}
            alt=""
          />
        </div>
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={refs.setFloating}
            {...getFloatingProps()}
            className={clsx(styles.dropdown, open && styles.open)}
            style={{ width: floatingWidth }}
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

            <button
              type="button"
              className={clsx(styles.item, styles.logout)}
              role="menuitem"
              disabled={isSigningOut}
              onClick={() => {
                setOpen(false);
                signOut(undefined, {
                  onSuccess: () => {
                    router.push('/');
                    router.refresh();
                  },
                });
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
