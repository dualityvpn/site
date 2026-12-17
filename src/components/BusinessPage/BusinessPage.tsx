import { BUSINESS_MAIL_SUBJECT, type BusinessLocale } from '@/data/business';
import { getBusinessContent } from '@/lib/business/content';
import { SOURCE_CODE_URL, SUPPORT_EMAIL } from '@/lib/config/config';
import { faqPageJsonLd } from '@/lib/seo/schema';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingText from '@/components/LandingPage/LandingText';
import ButtonLink from '@/ui/Button/ButtonLink';
// The layout, type and blocks of /partners, as on /creators and /router; this page adds the repositories panel.
import shared from '@/components/PartnersPage/PartnersPage.module.scss';
import styles from './BusinessPage.module.scss';

type Props = { locale: BusinessLocale };

/** The email button's address: support, with the subject filled in; none without the address in the configuration. */
const MAIL_HREF = SUPPORT_EMAIL
  ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(BUSINESS_MAIL_SUBJECT)}`
  : undefined;

/**
 * /business: launching a VPN service of one's own on our open code, with our help. Every word is the
 * operator's (lib/business/content.ts); the calls to action are an email to support with the subject
 * BUSINESS_MAIL_SUBJECT and the contact form, or the contact form alone when no address is configured.
 */
export default async function BusinessPage({ locale }: Props) {
  const content = await getBusinessContent(locale);
  const contact = (theme: 'black' | 'white', className?: string) =>
    MAIL_HREF ? (
      <div className={clsx(shared.actions, className)}>
        <ButtonLink
          href={MAIL_HREF}
          theme={theme}
          size="medium"
        >
          {content.contact.mail}
        </ButtonLink>
        <Link
          href="/contact-us"
          className={shared.textLink}
        >
          {content.contact.form}
        </Link>
      </div>
    ) : (
      <div className={clsx(shared.actions, className)}>
        <ButtonLink
          href="/contact-us"
          theme={theme}
          size="medium"
        >
          {content.contact.form}
        </ButtonLink>
      </div>
    );
  const paragraphs = (items: string[], className: string) =>
    items.map((paragraph) => (
      <p
        key={paragraph}
        className={className}
      >
        <LandingText
          text={paragraph}
          locale={locale}
        />
      </p>
    ));
  const cards = (items: { title: string; text: string }[]) => (
    <ul className={styles.cards}>
      {items.map((item) => (
        <li
          key={item.title}
          className={shared.step}
        >
          <h3 className={shared.stepTitle}>{item.title}</h3>
          <p className={shared.stepText}>{item.text}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={shared.page}>
      <section className={shared.hero}>
        <div className={styles.heroText}>
          <h1 className={shared.title}>{content.h1}</h1>
          {paragraphs(content.lead, shared.lead)}
          {contact('black')}
        </div>

        <figure className={styles.code}>
          <figcaption className={styles.codeTitle}>{content.code.title}</figcaption>
          <ul className={styles.repos}>
            {content.code.items.map((repo) => (
              <li key={repo.title}>
                <a
                  href={`${SOURCE_CODE_URL}/${repo.title}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.repo}
                >
                  <span className={styles.repoName}>{repo.title}</span>
                  <span className={styles.repoText}>{repo.text}</span>
                  <span className={styles.repoLicence}>{repo.licence}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            href={SOURCE_CODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.codeLink}
          >
            {content.code.link}
          </a>
        </figure>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.launch.heading}</h2>
        <p className={shared.intro}>{content.launch.intro}</p>
        {cards(content.launch.items)}
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.knowHow.heading}</h2>
        <p className={shared.intro}>{content.knowHow.intro}</p>
        {cards(content.knowHow.items)}
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.licence.heading}</h2>
        {paragraphs(content.licence.paragraphs, shared.intro)}
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.guides.heading}</h2>
        <ul className={shared.list}>
          {content.guides.items.map((item) => (
            <li key={item}>
              <LandingText
                text={item}
                locale={locale}
              />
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
        {contact('white', styles.closingActions)}
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(content.faq)) }}
      />
    </div>
  );
}
