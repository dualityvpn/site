import DeleteAccountSignInForm from './form';
import styles from './page.module.scss';
import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import Link from 'next/link';
import { APP_DEVELOPER } from '@/lib/config/config';
import { useTranslations } from 'next-intl';

export default function DeleteAccountPage() {
  const t = useTranslations('Auth');
  return (
    <section>
      <TitleBlurredText
        text={'Duality - VPN & Proxy'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        className={styles.heroTitle}
        size={'small'}
      />
      <div className={styles.formContainer}>
        <p className={styles.description}>
          {APP_DEVELOPER
            ? t('deleteAccount.introWithDeveloper', { developer: APP_DEVELOPER })
            : t('deleteAccount.intro')}
        </p>
        <DeleteAccountSignInForm />
        <p className={styles.registerLink}>
          {t.rich('signIn.noAccount', {
            link: (chunks) => (
              <Link
                href={'/registration'}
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
