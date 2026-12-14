'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { Link } from '@/i18n/routing';
import { usePartnerOverview, usePartnerSignUp } from '@/lib/hooks/usePartner';
import { PARTNER_ERROR } from '@/lib/types/partner';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import SignInGate from './SignInGate';
import CodeHero from './CodeHero';
import StatCards from './StatCards';
import DisplayNamePanel from './DisplayNamePanel';
import LinksPanel from './LinksPanel';
import KeysPanel from './KeysPanel';
import KitPanel from './KitPanel';
import type { PartnerKit } from '@/lib/partners/kit';
import SalesList from './SalesList';
import PayoutPanel from './PayoutPanel';
import TermsBanner from './TermsBanner';
import TermsConsent from './TermsConsent';
import styles from './PartnerCabinet.module.scss';

/**
 * The partner cabinet of the signed-in account: a "Get my partner code" button for an account that is no
 * partner yet, else the code and share link, the display name, the counts, the tracked links, the keys an
 * operator gave (only when there are some), the creative kit
 * (`kit`, read on the server; none without the assets), the sales, the wallet and the payouts. `termsHref`
 * is the page of the program's terms the join step links to: /partners/terms once it is published. While the
 * catalogue names a Partner Terms version the partner has not accepted, a banner asks him to.
 */
export default function PartnerCabinet({ kit, termsHref }: { kit?: PartnerKit; termsHref: string }) {
  const t = useTranslations('PartnerCabinet');
  const overview = usePartnerOverview();
  const { partnerTermsVersion: termsVersion } = usePricing();

  if (overview.isPending) {
    return (
      <section className={styles.cabinet}>
        <p
          className={styles.status}
          role="status"
        >
          {t('loading')}
        </p>
      </section>
    );
  }

  const result = overview.data;
  if (result && !result.ok && result.status === 401) return <SignInGate />;
  if (result && !result.ok && (result.code === PARTNER_ERROR.notPartner || result.status === 404))
    return (
      <Join
        refreshing={overview.isFetching}
        termsHref={termsHref}
      />
    );
  if (!result || !result.ok) {
    return (
      <section className={styles.cabinet}>
        <div className={styles.status}>
          <p role="alert">{t('error')}</p>
          <Button
            theme="black"
            size="small"
            onClick={() => overview.refetch()}
          >
            {t('retry')}
          </Button>
        </div>
      </section>
    );
  }

  const data = result.data;
  return (
    <section className={styles.cabinet}>
      <h1 className={styles.pageTitle}>{t('title')}</h1>
      {termsVersion && data.terms_accepted === false && (
        <TermsBanner
          version={termsVersion}
          termsHref={termsHref}
        />
      )}
      {data.code && data.share_link ? (
        <CodeHero
          code={data.code}
          shareLink={data.share_link}
        />
      ) : (
        <p className={styles.notice}>{t('noCode')}</p>
      )}
      {data.code && (
        <div className={styles.section}>
          <DisplayNamePanel
            code={data.code}
            current={data.display_name}
          />
        </div>
      )}
      <StatCards overview={data} />
      {data.code && (
        <div className={styles.section}>
          <LinksPanel />
        </div>
      )}
      <KeysPanel />
      <div className={styles.columns}>
        <SalesList overview={data} />
        <PayoutPanel overview={data} />
      </div>
      {kit && data.code && data.share_link && (
        <div className={styles.section}>
          <KitPanel
            kit={kit}
            code={data.code}
            shareLink={data.share_link}
          />
        </div>
      )}
    </section>
  );
}

/**
 * An account that is no partner yet: what it gets, and the one button that issues the code. The cabinet
 * reads the overview again once the code is issued (`refreshing` until it has).
 */
function Join({ refreshing, termsHref }: { refreshing: boolean; termsHref: string }) {
  const t = useTranslations('PartnerCabinet.join');
  const { partnerTerms, partnerFollowerOffer: offer, partnerTermsVersion: termsVersion } = usePricing();
  const [accepted, setAccepted] = useState(false);
  const signUp = usePartnerSignUp();
  const refusal = signUp.data !== undefined && !signUp.data.ok ? signUp.data : undefined;
  const failed = refusal !== undefined;
  const working = signUp.isPending || (refreshing && signUp.isSuccess && !failed);
  const errorKey =
    refusal?.code === PARTNER_ERROR.otherAccount
      ? 'errorOtherAccount'
      : refusal?.code === PARTNER_ERROR.termsNotAccepted
        ? 'errorTerms'
        : 'error';

  return (
    <section className={styles.cabinet}>
      <div className={styles.join}>
        <h1 className={styles.joinTitle}>{t('title')}</h1>
        {partnerTerms && (
          <p className={styles.joinText}>
            {t('terms', {
              full: partnerTerms.fullSharePercent,
              payments: partnerTerms.fullSharePayments,
              later: partnerTerms.laterSharePercent,
            })}
          </p>
        )}
        {offer && (
          <p className={styles.joinText}>
            {offer.kind === 'premiumTrial' ? t('trial', { days: offer.days }) : t('bonus', { gb: offer.gb })}
          </p>
        )}
        {termsVersion && (
          <TermsConsent
            version={termsVersion}
            termsHref={termsHref}
            checked={accepted}
            onChange={setAccepted}
            onDark
          />
        )}
        <Button
          theme="white"
          size="large"
          className={styles.joinButton}
          disabled={working || (termsVersion !== undefined && !accepted)}
          onClick={() => signUp.mutate(termsVersion)}
        >
          {working ? t('working') : t('button')}
        </Button>
        {failed && (
          <p
            className={styles.joinError}
            role="alert"
          >
            {t(errorKey)}
          </p>
        )}
        {!termsVersion && (
          <p className={styles.joinNote}>
            {t.rich('note', {
              terms: (chunks) => (
                <Link
                  href={termsHref}
                  className={styles.inlineLink}
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        )}
      </div>
    </section>
  );
}
