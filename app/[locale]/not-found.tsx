import styles from './not-found.module.scss';
import ButtonLink from '@/ui/Button/ButtonLink';
import { useTranslations } from 'next-intl';

export default function NotFoundPage() {
  const t = useTranslations('NotFound');
  return (
    <main className={styles.container}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.text}>{t('text')}</p>

      <ButtonLink
        href="/"
        theme="black"
        className={styles.button}
      >
        {t('goHome')}
      </ButtonLink>
    </main>
  );
}
