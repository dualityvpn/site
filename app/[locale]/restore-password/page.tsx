import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import styles from './page.module.scss';
import RestorePasswordForm from './form';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function RestorePasswordPage() {
  const t = useTranslations('Auth.restore');
  return (
    <section>
      <TitleBlurredText
        text={t('title')}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'xsmall'}
      />
      <div className={styles.formContainer}>
        <RestorePasswordForm />
        <p className={styles.registerLink}>
          {t.rich('back', {
            link: (chunks) => (
              <Link
                href={'/signin'}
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
