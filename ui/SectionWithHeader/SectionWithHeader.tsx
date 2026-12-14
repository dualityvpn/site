import React from 'react';
import css from './SectionWithHeader.module.scss';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';

interface SectionWithHeaderProps {
  header: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
  className?: string;
  headerLink?: string;
}

const SectionWithHeader = ({ header, children, className, headerRight, headerLink }: SectionWithHeaderProps) => {
  return (
    <section className={clsx(css.sectionWithHeader, className)}>
      <div className={css.headerContainer}>
        {headerLink ? (
          <Link href={headerLink} className={css.headerLink}>
            <h2>{header}</h2>
          </Link>
        ) : (
          <h2>{header}</h2>
        )}
        {headerRight}
      </div>
      {children}
    </section>
  );
};

export default SectionWithHeader;
