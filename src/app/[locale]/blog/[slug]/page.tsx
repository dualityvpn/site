import Image from 'next/image';
import { getPostBySlug, getPostLocales } from '@/lib/blog/getPostBySlug';
import { blogListLocale, getAllPosts } from '@/lib/blog/getAllPosts';
import styles from './page.module.scss';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import DownloadOurAppNowSection from '../../sections/download-our-app-now';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import { getLocale, getTranslations } from 'next-intl/server';
import { routing, redirect, permanentRedirect } from '@/i18n/routing';
import { SITE_URL } from '@/lib/config/config';
import { ORGANIZATION_LOGO, faqPageJsonLd } from '@/lib/seo/schema';
import { buildPageMetadata } from '@/lib/metadata';

type Post = NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>;

/** When the post was published and last changed (front matter `date`, `updated` or `lastReviewed`), ISO 8601. */
function postDates(post: Post) {
  const modifiedAt = post.updated || post.lastReviewed;
  return {
    publishedTime: post.date ? new Date(post.date).toISOString() : undefined,
    modifiedTime: modifiedAt ? new Date(modifiedAt).toISOString() : undefined,
  };
}

const BRAND_SUFFIX = ' | Duality VPN';
const TITLE_WITH_BRAND_MAX = 60;

export async function generateStaticParams() {
  // Generate params for all locales
  const allParams: { slug: string }[] = [];
  for (const locale of routing.locales) {
    const posts = getAllPosts(locale);
    posts.forEach((p) => allParams.push({ slug: p.slug }));
  }
  // Remove duplicates
  return [...new Map(allParams.map((p) => [p.slug, p])).values()];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = await getPostBySlug(slug, locale);
  if (!post) return {};

  // hreflang only between the versions that exist; x-default is English when there is one.
  const postLocales = getPostLocales(slug);
  const languages: Record<string, string> = Object.fromEntries(
    postLocales.map((loc) => [loc, `${SITE_URL}/${loc}/blog/${slug}`]),
  );
  languages['x-default'] = `${SITE_URL}/${postLocales.includes('en') ? 'en' : locale}/blog/${slug}`;

  const page = await buildPageMetadata({
    // The brand only when the whole title still fits a search result (about 60 characters).
    title:
      post.title.length <= TITLE_WITH_BRAND_MAX - BRAND_SUFFIX.length ? `${post.title}${BRAND_SUFFIX}` : post.title,
    description: post.description,
    social: { title: post.title, description: post.description },
    // A post without a cover gets the site's card as its preview image.
    image: post.coverImage ? { url: `${SITE_URL}${post.coverImage}` } : undefined,
    locales: postLocales,
    article: postDates(post),
  });
  return {
    ...page,
    alternates: {
      canonical: `${SITE_URL}/${locale}/blog/${slug}`,
      languages,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = await getTranslations('Blog');
  const post = await getPostBySlug(slug, locale);
  if (!post) {
    // A locale without posts of its own lists the English ones: its link opens the English article.
    const listLocale = getPostLocales(slug).find((l) => l === blogListLocale(locale));
    if (listLocale && listLocale !== locale) redirect({ href: `/blog/${slug}`, locale: listLocale });
    // The article exists, but not in this language (a language switch lands here): open it in
    // English, or in its first language, for good. An unknown slug stays a 404.
    const postLocales = getPostLocales(slug);
    if (postLocales.length > 0) {
      permanentRedirect({ href: `/blog/${slug}`, locale: postLocales.includes('en') ? 'en' : postLocales[0] });
    }
    notFound();
  }

  const baseUrl = SITE_URL;
  const localePath = `/${locale}`;
  const articleUrl = `${baseUrl}${localePath}/blog/${slug}`;

  // Article Schema.org structured data
  const imageUrl = post.coverImage ? `${baseUrl}${post.coverImage}` : `${baseUrl}/assets/images/og/duality-home.png`;
  const { publishedTime, modifiedTime } = postDates(post);
  const publishedDate = publishedTime ?? new Date().toISOString();
  const modifiedDate = modifiedTime ?? publishedDate;

  const authorName = post.author || 'Duality VPN editorial team';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: [imageUrl],
    author: post.author
      ? {
          '@type': 'Person',
          name: authorName,
        }
      : {
          '@type': 'Organization',
          name: 'Duality VPN',
          url: baseUrl,
        },
    publisher: {
      '@type': 'Organization',
      name: 'Duality VPN',
      logo: ORGANIZATION_LOGO,
    },
    datePublished: publishedDate,
    dateModified: modifiedDate,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    inLanguage: locale,
  };

  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {post.faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(post.faq)) }}
        />
      )}
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        isHeading={false}
      />
      <article className={styles.article}>
        <h1 className={styles.title}>{post.title}</h1>

        {post.coverImage && (
          <div className={styles.hero}>
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              sizes="(min-width: 1024px) 1000px, 100vw"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        )}

        <div className={styles.metaRow}>
          {post.author && (
            <span className={styles.author}>
              {t('author')}: {post.author}
            </span>
          )}
        </div>

        {post.blocks.map((b, idx) => {
          if (b.type === 'intro') {
            return (
              <div
                key={idx}
                className={styles.intro}
                dangerouslySetInnerHTML={{ __html: b.html }}
              />
            );
          }
          if (b.type === 'section') {
            return (
              <section
                className={styles.section}
                key={idx}
              >
                <h2 className={styles.sectionTitle}>{b.title}</h2>
                <div
                  className={styles.sectionBody}
                  dangerouslySetInnerHTML={{ __html: b.html }}
                />
              </section>
            );
          }
          if (b.type === 'image') {
            return (
              <figure
                className={styles.hero}
                key={idx}
              >
                <Image
                  src={b.src}
                  alt={b.alt}
                  fill
                  sizes="(min-width: 1024px) 1000px, 100vw"
                  style={{ objectFit: 'cover' }}
                  priority
                />
              </figure>
            );
          }
          return null;
        })}
      </article>

      <DownloadOurAppNowSection />
    </section>
  );
}
