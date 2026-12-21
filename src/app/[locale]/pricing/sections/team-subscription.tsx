import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import ButtonLink from '@/ui/Button/ButtonLink';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** A subscription for a team: set up on request, through the contact form. */
const TeamSubscriptionSection = () => {
  const t = useTranslations('Pricing.Team');

  return (
    <Card
      theme="black"
      className={clsx(bento.card, bento.span7, styles.team)}
    >
      <span className={clsx(bento.chip, styles.teamTag)}>{t('title')}</span>
      <h2 className={clsx(bento.cardTitle, styles.teamTitle)}>{t('heading')}</h2>
      <p className={clsx(bento.cardText, bento.onBlack, styles.teamText)}>{t('text')}</p>
      <h3 className={styles.teamSetup}>{t('setupHeading')}</h3>
      <p className={clsx(bento.cardText, bento.onBlack, styles.teamText)}>{t('setupText')}</p>
      <ButtonLink
        href="/contact-us"
        theme="white"
        className={clsx(bento.action, bento.borderless, styles.teamButton)}
      >
        {t('cta')}
      </ButtonLink>
    </Card>
  );
};

export default TeamSubscriptionSection;
