import type { Locale } from '@/i18n/locales';
import { CREATORS_TEXT_LOCALE, getCreatorsContent } from '@/lib/creators/content';
import { faqPageJsonLd } from '@/lib/seo/schema';
import ButtonLink from '@/ui/Button/ButtonLink';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingText from '@/components/LandingPage/LandingText';
// The layout, type and blocks of /partners, its sibling page; this page adds the series panel and the offer.
import shared from '@/components/PartnersPage/PartnersPage.module.scss';
import styles from './CreatorsPage.module.scss';

type Props = { locale: Locale };

/**
 * /creators: the media kit for channels that want a paid integration. Every word is the operator's
 * (lib/creators/content.ts); every call to action opens the Telegram chat the text names.
 */
export default async function CreatorsPage({ locale }: Props) {
  const content = await getCreatorsContent();
  const contact = (theme: 'black' | 'white') => (
    <ButtonLink
      href={content.contact.url}
      target="_blank"
      rel="noopener noreferrer"
      theme={theme}
      size="medium"
    >
      {content.contact.label}
    </ButtonLink>
  );

  return (
    <div
      className={shared.page}
      lang={CREATORS_TEXT_LOCALE}
    >
      <section className={shared.hero}>
        <div className={styles.heroText}>
          <h1 className={shared.title}>{content.h1}</h1>
          {content.lead.map((paragraph) => (
            <p
              key={paragraph}
              className={shared.lead}
            >
              <LandingText
                text={paragraph}
                locale={locale}
              />
            </p>
          ))}
          <div className={shared.actions}>
            {contact('black')}
            <a
              href="#offer"
              className={shared.textLink}
            >
              {content.offer.heading}
            </a>
          </div>
        </div>

        <figure className={styles.series}>
          <figcaption className={styles.seriesTitle}>{content.series.title}</figcaption>
          <ol className={styles.videos}>
            {content.series.items.map((video) => (
              <li
                key={video.title}
                className={styles.video}
              >
                <span
                  className={styles.frame}
                  aria-hidden
                />
                <span className={styles.videoTitle}>{video.title}</span>
                <span className={styles.videoLink}>{video.text}</span>
              </li>
            ))}
          </ol>
          <div
            className={styles.merge}
            aria-hidden
          />
          <p className={styles.destination}>{content.series.destination}</p>
          <p className={styles.seriesCaption}>{content.series.caption}</p>
        </figure>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.about.heading}</h2>
        <div className={styles.about}>
          {content.about.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className={shared.intro}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section
        id="offer"
        className={shared.block}
      >
        <h2 className={shared.heading}>{content.offer.heading}</h2>
        <ul className={styles.offer}>
          {content.offer.items.map((item) => (
            <li
              key={item.title}
              className={styles.offerItem}
            >
              <h3 className={shared.stepTitle}>{item.title}</h3>
              <p className={shared.stepText}>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.ask.heading}</h2>
        <p className={shared.intro}>{content.ask.intro}</p>
        <ul className={shared.list}>
          {content.ask.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.steps.heading}</h2>
        <ol className={shared.steps}>
          {content.steps.items.map((step, index) => (
            <li
              key={step.title}
              className={shared.step}
            >
              <span
                className={shared.stepNumber}
                aria-hidden
              >
                {index + 1}
              </span>
              <h3 className={shared.stepTitle}>{step.title}</h3>
              <p className={shared.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={shared.block}>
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

      <section className={shared.closing}>
        <h2 className={shared.closingTitle}>{content.closing.title}</h2>
        <p className={shared.closingText}>{content.closing.text}</p>
        {contact('white')}
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(content.faq)) }}
      />
    </div>
  );
}
