import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { Link } from '@/i18n/routing';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** The blog post that compares the prices with other VPN services. */
const COMPARISON_POST = '/blog/duality-vpn-price-cut-comparison';

/** A link to the price comparison with other VPN services. */
const CompareSection = () => {
  const t = useTranslations('Pricing');

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.span5, styles.compare)}
    >
      <Link
        href={COMPARISON_POST}
        className={styles.compareLink}
      >
        {t('compareLink')}{' '}
        <span
          aria-hidden="true"
          className={styles.arrow}
        >
          →
        </span>
      </Link>
      <Image
        src="/assets/images/sections/home/seated.png"
        alt=""
        width={400}
        height={681}
        sizes="170px"
        className={clsx(bento.peek, styles.compareSeated)}
      />
    </Card>
  );
};

export default CompareSection;
