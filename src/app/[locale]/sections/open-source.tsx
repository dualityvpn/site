import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { SOURCE_CODE_URL } from '@/lib/config/config';
import bento from '@/styles/bento.module.scss';
import styles from './home.module.scss';

type OpenSourceSectionProps = {
  /** The card's span on the bento grid: a third of the row next to the plans on the home page. */
  className?: string;
};

/** The code is public and the company is in Romania: on the home page next to the plans, and on the download page. */
const OpenSourceSection = ({ className = bento.span4 }: OpenSourceSectionProps) => {
  const t = useTranslations('Home.OpenSource');

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, styles.sourceCard, className)}
    >
      <h2 className={styles.sourceTitle}>{t('title')}</h2>
      <p className={bento.cardText}>{t('text')}</p>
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
        className={clsx(bento.peek, styles.seatedPeek)}
      />
    </Card>
  );
};

export default OpenSourceSection;
