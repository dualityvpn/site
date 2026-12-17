import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/locales';
import { Link } from '@/i18n/routing';
import type { ToolContent } from '@/lib/tools/content';
import { reverseDns } from '@/lib/tools/reverse-dns';
import type { IpFamily } from '@/lib/types/ip';
import { parseAcceptLanguage, parseUserAgent, type UserAgentPart } from '@/lib/utils/user-agent';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingBlock from '@/components/LandingPage/LandingBlock';
import LandingText from '@/components/LandingPage/LandingText';
import IpAddresses from './IpAddresses';
import BrowserSettings from './BrowserSettings';
// The layout, type and blocks of /partners, as on /router.
import shared from '@/components/PartnersPage/PartnersPage.module.scss';
import styles from './WhatIsMyIp.module.scss';

type Props = {
  locale: Locale;
  /** The visitor's address as the site saw it, and its family; null when the request carried none. */
  ip: string | null;
  family: IpFamily | null;
  /** ISO 3166 code of the address's country, when an edge in front of the site put it in the headers. */
  country: string | null;
  userAgent: string | null;
  acceptLanguage: string | null;
  /** The explanations and the FAQ from the private assets; null without them. */
  content: ToolContent | null;
  ipLeakTestPath: string;
};

/** The flag emoji of a two-letter country code: its two regional indicator symbols. */
const flag = (code: string) => String.fromCodePoint(...Array.from(code, (c) => 0x1f1e6 + c.charCodeAt(0) - 65));

const describe = (part: UserAgentPart | null) => (part ? [part.name, part.version].filter(Boolean).join(' ') : null);

async function ReverseDnsNames({ ip }: { ip: string }) {
  const t = await getTranslations('WhatIsMyIp');
  const names = await reverseDns(ip);
  return names.length > 0 ? <span dir="ltr">{names.join(', ')}</span> : t('noPtr');
}

/**
 * /tools/what-is-my-ip: the visitor's public address, rendered on the server from the request,
 * what the site can tell about it and about the browser, then the operator's explanations and FAQ.
 */
export default async function WhatIsMyIp({
  locale,
  ip,
  family,
  country,
  userAgent,
  acceptLanguage,
  content,
  ipLeakTestPath,
}: Props) {
  const t = await getTranslations('WhatIsMyIp');
  const agent = userAgent ? parseUserAgent(userAgent) : null;
  const languages = acceptLanguage ? parseAcceptLanguage(acceptLanguage) : [];
  const countryName = country ? new Intl.DisplayNames([locale], { type: 'region' }).of(country) : undefined;

  return (
    <div className={shared.page}>
      <section className={styles.hero}>
        <h1 className={shared.title}>{t('title')}</h1>
        <p className={shared.lead}>{t('intro')}</p>

        <div className={styles.card}>
          <IpAddresses
            serverIp={ip}
            serverFamily={family}
            ipLeakTestPath={ipLeakTestPath}
          />

          {ip && family && (
            <dl className={styles.details}>
              {country && countryName && (
                <div className={styles.row}>
                  <dt>{t('country')}</dt>
                  <dd>
                    <span aria-hidden>{flag(country)}</span> {countryName}
                  </dd>
                </div>
              )}
              <div className={styles.row}>
                <dt>{t('reverseDns')}</dt>
                <dd>
                  <Suspense fallback={<span className={styles.pending}>{t('checking')}</span>}>
                    <ReverseDnsNames ip={ip} />
                  </Suspense>
                </dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section className={styles.block}>
        <h2 className={shared.heading}>{t('browserHeading')}</h2>
        <dl className={styles.details}>
          <div className={styles.row}>
            <dt>{t('browser')}</dt>
            <dd>{describe(agent?.browser ?? null) ?? t('notReported')}</dd>
          </div>
          <div className={styles.row}>
            <dt>{t('os')}</dt>
            <dd>{describe(agent?.os ?? null) ?? t('notReported')}</dd>
          </div>
          <div className={styles.row}>
            <dt>{t('userAgent')}</dt>
            <dd
              className={styles.code}
              dir="ltr"
            >
              {userAgent ?? t('notReported')}
            </dd>
          </div>
          <div className={styles.row}>
            <dt>{t('acceptLanguage')}</dt>
            <dd dir="ltr">{languages.length > 0 ? languages.join(', ') : t('notReported')}</dd>
          </div>
          <BrowserSettings />
        </dl>
      </section>

      <section className={styles.block}>
        <h2 className={shared.heading}>{t('moreHeading')}</h2>
        <Link
          href={ipLeakTestPath}
          className={styles.toolLink}
        >
          <strong>{t('ipLeakTest')}</strong>
          <span>{t('ipLeakTestText')}</span>
        </Link>
      </section>

      {content?.sections.map((section) => (
        <section
          key={section.heading}
          className={`${styles.block} ${styles.prose}`}
        >
          <h2 className={shared.heading}>{section.heading}</h2>
          {section.blocks.map((block, i) => (
            <LandingBlock
              key={i}
              block={block}
              locale={locale}
            />
          ))}
        </section>
      ))}

      {content && (
        <section className={styles.block}>
          <h2 className={shared.heading}>{content.faqHeading}</h2>
          <div className={shared.faq}>
            {content.faq.map((entry) => (
              <FaqItem
                key={entry.question}
                title={entry.question}
              >
                <p>
                  <LandingText
                    text={entry.answer}
                    locale={locale}
                  />
                </p>
              </FaqItem>
            ))}
          </div>
        </section>
      )}

      <p className={styles.privacy}>{t('privacy')}</p>
    </div>
  );
}
