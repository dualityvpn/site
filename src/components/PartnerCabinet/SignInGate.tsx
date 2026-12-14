import { useTranslations } from 'next-intl';
import ButtonLink from '@/ui/Button/ButtonLink';
import { PARTNER_CABINET_PATH } from '@/data/partners';
import { withReturnPath } from '@/lib/utils/return-path';
import styles from './PartnerCabinet.module.scss';

/**
 * The cabinet without a signed-in account: the partner is an account of the site, so the way in is the
 * site's own sign-in and sign-up, which return here (`?next=/partner`).
 */
export default function SignInGate() {
  const t = useTranslations('PartnerCabinet.gate');
  return (
    <section className={styles.cabinet}>
      <div className={styles.gate}>
        <h1 className={styles.gateTitle}>{t('title')}</h1>
        <p className={styles.gateText}>{t('text')}</p>
        <div className={styles.gateActions}>
          <ButtonLink
            href={withReturnPath('/signin', PARTNER_CABINET_PATH)}
            theme="white"
            size="medium"
          >
            {t('signIn')}
          </ButtonLink>
          <ButtonLink
            href={withReturnPath('/registration', PARTNER_CABINET_PATH)}
            theme="black"
            size="medium"
            className={styles.outlineOnDark}
          >
            {t('signUp')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
