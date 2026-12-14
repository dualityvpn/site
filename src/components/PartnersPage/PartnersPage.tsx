import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/locales';
import { PARTNER_CABINET_PATH } from '@/data/partners';
import { getPartnersContent, partnersTextLocale } from '@/lib/partners/content';
import { getCreatorsContent, isCreatorsPublished } from '@/lib/creators/content';
import { notFound } from 'next/navigation';
import { getPricingCatalog } from '@/lib/pricing/catalog';
import { formatUsdShort } from '@/lib/pricing/format';
import { faqPageJsonLd } from '@/lib/seo/schema';
import { Link } from '@/i18n/routing';
import ButtonLink from '@/ui/Button/ButtonLink';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingText from '@/components/LandingPage/LandingText';
import PaymentStrip from './PaymentStrip';
import EarningsCalculator from './EarningsCalculator';
import WorkedExample from './WorkedExample';
import CabinetPreview from './CabinetPreview';
import { sampleCabinet } from '@/lib/partners/sample';
import styles from './PartnersPage.module.scss';

type Props = { locale: Locale };

/** How many new followers a month the hero's worked example scales to. */
const EXAMPLE_FOLLOWERS = 20;

/**
 * /partners: the partner program for bloggers. The text is the operator's (lib/partners/content.ts),
 * every figure of the terms is the catalogue's (plans.json `partners`), and every call to action
 * leads to the partner cabinet, which signs the blogger in and issues the code.
 */
export default async function PartnersPage({ locale }: Props) {
  const textLocale = partnersTextLocale(locale);
  const content = await getPartnersContent(textLocale);
  // The link to the media kit for a paid integration (/creators), once that page is published.
  const creatorsLink = isCreatorsPublished() ? (await getCreatorsContent()).fromPartners : undefined;
  // In the language of the text: under a locale without its own text the page reads English.
  const t = await getTranslations({ locale: textLocale, namespace: 'Partners' });
  const { partnerTerms: terms, partnerFollowerOffer: offer, subscriptions } = getPricingCatalog();
  // The page is published only with the terms in the catalogue (isPartnersPublished).
  if (!terms) notFound();

  // Payout speed and the minimum are the hero's headline; the facts are the rest of the terms.
  const facts = [
    ...(offer === undefined
      ? []
      : [
          offer.kind === 'premiumTrial'
            ? { value: t('facts.trialValue', { days: offer.days }), label: t('facts.trial') }
            : { value: t('facts.bonusValue', { gb: offer.gb }), label: t('facts.bonus') },
        ]),
    {
      value: t('facts.laterValue', { percent: terms.laterSharePercent }),
      label: t('facts.later', { payments: terms.fullSharePayments }),
    },
    { value: t('facts.windowValue', { days: terms.attributionWindowDays }), label: t('facts.window') },
  ];
  // The cabinet preview is drawn by the cabinet's own components, in the cabinet's language.
  const cabinetMessages = (await getMessages({ locale: textLocale })).PartnerCabinet;
  const sample = sampleCabinet(terms, subscriptions.basic.month, new Date());

  return (
    <div
      className={styles.page}
      lang={textLocale}
    >
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.title}>{content.h1}</h1>
          {content.lead.map((paragraph) => (
            <p
              key={paragraph}
              className={styles.lead}
            >
              <LandingText
                text={paragraph}
                locale={locale}
              />
            </p>
          ))}
          <p className={styles.payoutHeadline}>
            <span className={styles.payoutDays}>{t('payout.days', { days: terms.payoutWithinDays })}</span>
            <span className={styles.payoutText}>
              {t('payout.text', { minimum: formatUsdShort(terms.minimumPayoutUsd) })}
            </span>
          </p>
          <div className={styles.actions}>
            <ButtonLink
              href={PARTNER_CABINET_PATH}
              theme="black"
              size="medium"
            >
              {t('start')}
            </ButtonLink>
            <a
              href="#how-it-works"
              className={styles.textLink}
            >
              {content.steps.heading}
            </a>
            {creatorsLink && (
              <Link
                href="/creators"
                className={styles.textLink}
              >
                {creatorsLink}
              </Link>
            )}
          </div>
        </div>
        <WorkedExample
          terms={terms}
          price={subscriptions.basic.month}
          followers={EXAMPLE_FOLLOWERS}
          labels={({ price, net, followers, yearOn }) => ({
            title: t('example.title'),
            setup: t('example.setup', { plan: t('calculator.basic'), price, net }),
            payment: (number) => t('strip.payment', { number }),
            later: (from, to) => t('example.later', { from, to }),
            each: (amount) => t('example.each', { amount }),
            year: t('example.year'),
            scale: t('example.scale', { followers, amount: yearOn }),
            note: t('example.note'),
          })}
        />
      </section>

      <dl className={styles.facts}>
        {facts.map((fact) => (
          <div
            key={fact.label}
            className={styles.fact}
          >
            <dt className={styles.factLabel}>{fact.label}</dt>
            <dd className={styles.factValue}>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section className={styles.block}>
        <div className={styles.getGrid}>
          <div>
            <h2 className={styles.heading}>{content.whatYouGet?.heading ?? t('preview.heading')}</h2>
            {content.whatYouGet && (
              <dl className={styles.getList}>
                {content.whatYouGet.items.map((item) => (
                  <div key={item.title}>
                    <dt className={styles.getTitle}>{item.title}</dt>
                    <dd className={styles.getText}>
                      <LandingText
                        text={item.text}
                        locale={locale}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <NextIntlClientProvider
            locale={textLocale}
            messages={{ PartnerCabinet: cabinetMessages }}
          >
            <CabinetPreview
              overview={sample.overview}
              links={sample.links}
              caption={t('preview.caption')}
            />
          </NextIntlClientProvider>
        </div>
      </section>

      <section
        id="how-it-works"
        className={styles.block}
      >
        <h2 className={styles.heading}>{content.steps.heading}</h2>
        <ol className={styles.steps}>
          {content.steps.items.map((step, index) => (
            <li
              key={step.title}
              className={styles.step}
            >
              <span
                className={styles.stepNumber}
                aria-hidden
              >
                {index + 1}
              </span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>
                <LandingText
                  text={step.text}
                  locale={locale}
                />
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{content.calculator.heading}</h2>
        <EarningsCalculator
          terms={terms}
          prices={subscriptions}
          labels={{
            period: t('calculator.period'),
            monthly: t('calculator.monthly'),
            yearly: t('calculator.yearly'),
            plan: t('calculator.plan'),
            basic: t('calculator.basic'),
            premium: t('calculator.premium'),
            perMonth: t('calculator.perMonth'),
            perYear: t('calculator.perYear'),
            subscribers: t('calculator.subscribers'),
            firstMonth: t('calculator.firstMonth'),
            yearOn: t('calculator.yearOn'),
            perSubscriber: t('calculator.perSubscriber'),
            firstYear: t('calculator.firstYear'),
            fullYears: t('calculator.fullYears', { payments: terms.fullSharePayments }),
            laterYears: t('calculator.laterYears', { from: terms.fullSharePayments + 1 }),
          }}
          note={content.calculator.text}
        />
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{content.earnings.heading}</h2>
        <div className={styles.earnGrid}>
          <ul className={styles.list}>
            {content.earnings.items.map((item) => (
              <li key={item}>
                <LandingText
                  text={item}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
          <PaymentStrip
            terms={terms}
            title={t('strip.title')}
            paymentLabel={(number) => t('strip.payment', { number })}
            laterLabel={t('strip.later')}
            caption={t('strip.caption')}
          />
        </div>
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{content.rules.heading}</h2>
        <p className={styles.intro}>{content.rules.intro}</p>
        <ul className={styles.list}>
          {content.rules.items.map((item) => (
            <li key={item}>
              <LandingText
                text={item}
                locale={locale}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{content.faqHeading}</h2>
        <div className={styles.faq}>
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

      <section className={styles.closing}>
        <h2 className={styles.closingTitle}>{t('closing.title')}</h2>
        <p className={styles.closingText}>{t('closing.text')}</p>
        <ButtonLink
          href={PARTNER_CABINET_PATH}
          theme="white"
          size="medium"
        >
          {t('start')}
        </ButtonLink>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(content.faq)) }}
      />
    </div>
  );
}
