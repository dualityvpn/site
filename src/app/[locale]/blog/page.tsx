import { getAllPosts } from '@/lib/blog/getAllPosts';
import styles from './page.module.scss';
import DownloadOurAppNowSection from '../sections/download-our-app-now';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import BlogCard from '@/components/BlogCard/BlogCard';
import { getLocale, getTranslations } from 'next-intl/server';
import { getPageMetadata } from '@/lib/metadata';
import shared from '@/styles/shared.module.scss';

export const generateMetadata = () => getPageMetadata('blog');

export default async function BlogPage() {
  const locale = await getLocale();
  const posts = getAllPosts(locale);
  const t = await getTranslations('Blog');

  return (
    <section className={styles.blog}>
      <h1 className={shared.visuallyHidden}>{t('heading')}</h1>
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        isHeading={false}
      />
      <div className={styles.grid}>
        {posts.map((post) => (
          <BlogCard
            key={post.slug}
            slug={post.slug}
            title={post.title}
            excerpt={post.excerpt}
            coverImage={post.coverImage}
          />
        ))}
      </div>

      <DownloadOurAppNowSection />
    </section>
  );
}
