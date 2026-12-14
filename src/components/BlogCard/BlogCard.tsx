'use client';

import { Link } from '@/i18n/routing';
import Image from 'next/image';
import styles from './BlogCard.module.scss';
import { useTranslations } from 'next-intl';

type BlogCardProps = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string;
};

export default function BlogCard({ slug, title, excerpt, coverImage }: BlogCardProps) {
  const t = useTranslations('Blog');

  return (
    <Link
      href={`/blog/${slug}`}
      className={styles.card}
    >
      {coverImage && (
        <Image
          className={styles.coverImage}
          src={coverImage}
          alt={title}
          width={420}
          height={260}
        />
      )}
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.text}>{excerpt}</p>
      <span>{t('readMore')}</span>
    </Link>
  );
}
