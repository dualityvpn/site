import { getTranslations } from 'next-intl/server';
import CopyField from '@/components/CopyField/CopyField';
import FaqItem from '@/components/FaqItem/FaqItem';
import { defined } from '@/lib/config/config';
import { shareLinks } from '@/lib/partners/share';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import ButtonLink from '@/ui/Button/ButtonLink';
import ClickBeacon from './ClickBeacon';
import styles from './InvitePage.module.scss';

type Props = {
  /** The partner's code, in capitals; already checked for the form of a code (lib/partners/share.ts). */
  code: string;
  /** The name the partner chose to be shown with; without one the page names the code. */
  displayName?: string;
  /** The placement of a tracked link (/r/<CODE>/<slug>); its links carry it, and the visit is counted. */
  slug?: string;
};

type TrustFeature = { title: string; text: string };
type FaqEntry = { question: string; answer: string };

/** The site's own answers the follower's page repeats (Home.FAQ.items): the platforms, and what is logged. */
const REUSED_FAQ = [1, 5] as const;

/**
 * /r/<CODE>: what a partner's follower sees. "<Name> recommends Duality VPN", the offer, the code on a ticket
 * with a copy button, and the ways to install the app, each carrying the code. Under it the site's own
 * points about the service and a short FAQ, all reused from the home page.
 */
export default async function InvitePage({ code, displayName, slug }: Props) {
  const t = await getTranslations('Invite');
  const download = await getTranslations('Download.Smart');
  const enterCode = (await getTranslations('Code'))('Title');
  const home = await getTranslations('Home');
  const offer = getPricingCatalog().partnerFollowerOffer;
  const links = shareLinks({ code, slug });
  const name = displayName ?? code;

  const stores = defined([
    links.appStore ? { href: links.appStore, label: download('macAppStore') } : undefined,
    links.googlePlay ? { href: links.googlePlay, label: download('googlePlay') } : undefined,
    links.telegram ? { href: links.telegram, label: download('telegram') } : undefined,
  ]);
  const trust = home.raw('Trust.features') as TrustFeature[];
  const siteFaq = home.raw('FAQ.items') as FaqEntry[];
  const faq: FaqEntry[] = [
    {
      question:
        offer?.kind === 'premiumTrial'
          ? t('faqCodeQuestionWithTrial', { days: offer.days })
          : offer?.kind === 'traffic'
            ? t('faqCodeQuestionWithBonus', { gb: offer.gb })
            : t('faqCodeQuestion'),
      answer: t('faqCodeAnswer', { code, enterCode }),
    },
    ...REUSED_FAQ.map((index) => siteFaq[index]).filter((entry): entry is FaqEntry => entry !== undefined),
  ];

  return (
    <div className={styles.page}>
      {slug && (
        <ClickBeacon
          code={code}
          slug={slug}
        />
      )}
      <section className={styles.hero}>
        <div className={styles.intro}>
          <h1 className={styles.title}>
            <span
              className={styles.name}
              translate="no"
            >
              {name}
            </span>{' '}
            {t('recommends')}
          </h1>
          <p className={styles.offer}>
            {offer?.kind === 'premiumTrial'
              ? t('offerWithTrial', { days: offer.days })
              : offer?.kind === 'traffic'
                ? t('offerWithBonus', { gb: offer.gb })
                : t('offer')}
          </p>
          <div className={styles.stores}>
            {stores.map(({ href, label }) => (
              <ButtonLink
                key={label}
                href={href}
                theme="black"
                size="medium"
                rel="noopener noreferrer"
              >
                {label}
              </ButtonLink>
            ))}
          </div>
        </div>

        <div className={styles.ticket}>
          <p className={styles.badge}>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className={styles.badgeIcon}
            >
              <path
                d="M3.5 8.5l3 3 6-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t('applied')}
          </p>
          <p className={styles.ticketLabel}>{t('codeLabel')}</p>
          <CopyField
            value={code}
            label={t('codeLabel')}
            fieldClassName={styles.codeField}
            buttonTheme="white"
          />
          <p className={styles.ticketNote}>
            {links.appsApplyCode ? t('appliedNoteApps', { enterCode }) : t('appliedNote', { enterCode })}
          </p>
        </div>
      </section>

      <ul className={styles.trust}>
        {trust.map((point) => (
          <li
            key={point.title}
            className={styles.trustItem}
          >
            <h2 className={styles.trustTitle}>{point.title}</h2>
            <p className={styles.trustText}>{point.text}</p>
          </li>
        ))}
      </ul>

      <section className={styles.faq}>
        <h2 className={styles.faqTitle}>{t('faqTitle')}</h2>
        <div className={styles.faqList}>
          {faq.map((entry) => (
            <FaqItem
              key={entry.question}
              title={entry.question}
            >
              <p>{entry.answer}</p>
            </FaqItem>
          ))}
        </div>
      </section>
    </div>
  );
}
