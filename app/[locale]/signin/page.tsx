import SignInForm from './form';
import styles from './form.module.scss';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import Link from 'next/link';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RETURN_PARAM, returnTarget, safeReturnPath, withReturnPath } from '@/lib/utils/return-path';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [RETURN_PARAM]?: string | string[] }>;
};

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  // `?next=/partner`: where to go once signed in (a path of this site only), else the profile.
  const next = (await searchParams)[RETURN_PARAM];
  const returnPath = safeReturnPath(next);
  const t = await getTranslations('Auth.signIn');
  return (
    <section>
      <TitleBlurredText
        text={t('title')}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        size={'small'}
      />
      <div className={styles.formContainer}>
        <SignInForm returnTo={returnTarget(next, locale, '/profile')} />
        <p className={styles.registerLink}>
          {t.rich('noAccount', {
            link: (chunks) => (
              <Link
                href={withReturnPath('/registration', returnPath)}
                className={styles.link}
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </section>
  );
}
