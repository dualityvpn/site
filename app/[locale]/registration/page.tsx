import SignUpForm from './form';
import styles from './form.module.scss';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import Link from 'next/link';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RETURN_PARAM, safeReturnPath, withReturnPath } from '@/lib/utils/return-path';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type Props = { searchParams: Promise<{ [RETURN_PARAM]?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  // `?next=/partner` is handed on to sign-in, which goes there once signed in.
  const returnPath = safeReturnPath((await searchParams)[RETURN_PARAM]);
  const t = await getTranslations('Auth.signUp');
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
        <SignUpForm returnPath={returnPath} />
        <p className={styles.formNote}>
          {t.rich('haveAccount', {
            link: (chunks) => (
              <Link
                href={withReturnPath('/signin', returnPath)}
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
