import Image from 'next/image';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import { formatLocalPrice } from '@/lib/utils/currency';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** Country routing is part of Premium: its monthly price and limits from the catalogue, and the plans. */
const PremiumSection = () => {
  const t = useTranslations('RoutingPage');
  const tOverview = useTranslations('Home.PlansOverview');
  const locale = useLocale();
  const { subscriptions, planCopy } = getPricingCatalog();

  return (
    <Card
      theme="gray"
      className={clsx(bento.card, bento.span5, styles.premium)}
    >
      <h2 className={clsx(bento.cardTitle, styles.premiumTitle)}>
        {t('premium.title', { price: formatLocalPrice(subscriptions.premium.month, locale) })}
      </h2>
      <p className={bento.cardText}>{tOverview('premiumNote', planCopy.premium)}</p>
      <ButtonLink
        href="/pricing"
        theme="black"
        className={clsx(bento.action, styles.premiumButton)}
      >
        {t('final.cta')}
      </ButtonLink>
      <Image
        src="/assets/images/sections/home/hand.png"
        alt=""
        width={400}
        height={795}
        sizes="170px"
        className={clsx(bento.peek, styles.premiumHand)}
      />
    </Card>
  );
};

export default PremiumSection;
