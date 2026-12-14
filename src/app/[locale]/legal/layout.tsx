'use client';

import React from 'react';
import styles from './layout.module.scss';

export default function LegalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Hide header and footer with CSS
  React.useEffect(() => {
    document.body.classList.add('legal-page');
    return () => {
      document.body.classList.remove('legal-page');
    };
  }, []);

  return (
    <main className={styles.legalMain}>
      <div className={styles.legalContainer}>{children}</div>
    </main>
  );
}
