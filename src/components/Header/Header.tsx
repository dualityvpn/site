'use client';

import React, { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';
import { usePathname } from 'next/navigation';
import styles from './Header.module.scss';
import BurgerButton from '@/components/BurgerButton/BurgerButton';
import { useTranslations } from 'next-intl';
import LoginButton from '@/components/LoginButton/LoginButton';
import OpenSourceBadge from '@/components/OpenSourceBadge/OpenSourceBadge';

const paths = ['home', 'download', 'pricing', 'routing', 'blog'] as const;

const Header = () => {
  const t = useTranslations('Nav');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const pathname = usePathname();
  const isActive = (item: string) => {
    if (!pathname) return false;
    return item === 'home' ? pathname === '/' : pathname.includes(`/${item}`);
  };

  const getHref = (path: string) => (path === 'home' ? '/' : `/${path}`);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <Link
        href="/"
        className={styles.homeLink}
      >
        {'</'}
      </Link>

      <OpenSourceBadge />

      {/* Desktop nav */}
      <nav className={styles.nav}>
        {paths.map((path) => (
          <Link
            key={path}
            href={getHref(path)}
            className={isActive(path) ? styles.activeLink : styles.link}
          >
            {t(path)}
          </Link>
        ))}
      </nav>

      {/* Log in / the account menu: in the nav row on desktop, next to the burger on phones */}
      <div className={styles.account}>
        <LoginButton />
      </div>

      {/* Burger (mobile only) */}
      <BurgerButton
        open={open}
        onClick={() => setOpen((v) => !v)}
      />

      {/* Mobile menu */}
      <div className={`${styles.mobileMenu} ${open ? styles.open : ''}`}>
        <nav className={styles.mobileNav}>
          {paths.map((path) => (
            <Link
              key={path}
              href={getHref(path)}
              className={isActive(path) ? styles.activeLink : styles.link}
              onClick={() => setOpen(false)}
            >
              {t(path)}
            </Link>
          ))}
        </nav>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className={styles.overlay}
          onClick={() => setOpen(false)}
        />
      )}
    </header>
  );
};

export default Header;
