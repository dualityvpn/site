import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { SOURCE_CODE_URL } from '@/lib/config/config';
import styles from './home.module.scss';

/** The code is public and the company is in Romania: the card next to the plans on the home page. */
const OpenSourceSection = () => {
  const t = useTranslations('Home.OpenSource');

  return (
    <Card
      theme="white"
      className={clsx(styles.card, styles.outlined, styles.span4, styles.sourceCard)}
    >
      <h2 className={styles.sourceTitle}>{t('title')}</h2>
      <p className={styles.cardText}>{t('text')}</p>
      <a
        href={SOURCE_CODE_URL}
        rel="noopener"
        className={styles.sourceLink}
      >
        {SOURCE_CODE_URL.replace(/^https:\/\//, '')}
      </a>
      <Image
        src="/assets/images/sections/home/seated.png"
        alt=""
        width={400}
        height={681}
        sizes="190px"
        className={clsx(styles.peek, styles.seatedPeek)}
      />
    </Card>
  );
};

export default OpenSourceSection;
