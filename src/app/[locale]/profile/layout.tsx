import React from 'react';
import Card from '@/ui/Card/Card';
import Sidebar from '@/components/Sidebar/Sidebar';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import styles from './layout.module.scss';
import { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('access_token')?.value;
  if (!token) redirect('/signin');

  return (
    <section className={styles.wrap}>
      <Card
        theme="black"
        className={styles.frame}
      >
        <Sidebar />
        <Card
          theme="white"
          className={styles.content}
        >
          {children}
        </Card>
      </Card>
    </section>
  );
}
