import styles from './CompanyBaseInfo.module.scss';
import { useTranslations } from 'next-intl';
import { SUPPORT_EMAIL } from '@/lib/config/config';

/** The lines under a policy's title (version, company details), then the support address. */
export const CompanyBaseInfo = ({ lines }: { lines: string[] }) => {
  const t = useTranslations('Common');
  return (
    <div className={styles.metaContainer}>
      {lines.map((line, index) => (
        <p
          key={index}
          className={styles.meta}
        >
          {line}
        </p>
      ))}
      {SUPPORT_EMAIL && (
        <p className={styles.meta}>
          {t.rich('contact', {
            email: SUPPORT_EMAIL,
            link: (chunks) => (
              <a
                className={styles.link}
                href={`mailto:${SUPPORT_EMAIL}`}
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      )}
    </div>
  );
};
