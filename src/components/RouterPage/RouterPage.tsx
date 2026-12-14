import type { Locale } from '@/i18n/locales';
import { getRouterContent, ROUTER_COMMANDS, ROUTER_LINKS } from '@/lib/router/content';
import { faqPageJsonLd } from '@/lib/seo/schema';
import CopyField from '@/components/CopyField/CopyField';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingText from '@/components/LandingPage/LandingText';
import ButtonLink from '@/ui/Button/ButtonLink';
// The layout, type and blocks of /partners.
import shared from '@/components/PartnersPage/PartnersPage.module.scss';
import styles from './RouterPage.module.scss';

type Props = { locale: Locale };

/**
 * /router: how to put Duality VPN on an OpenWrt router. The words are the operator's
 * (lib/router/content.ts); the commands are ROUTER_COMMANDS, each with a copy button, and the
 * addresses of the steps' buttons are ROUTER_LINKS.
 */
export default async function RouterPage({ locale }: Props) {
  const content = await getRouterContent(locale);
  const command = (name: keyof typeof ROUTER_COMMANDS) => (
    <div className={styles.command}>
      <CopyField
        value={ROUTER_COMMANDS[name]}
        label={content.commandLabel}
        fieldClassName={styles.commandField}
      />
    </div>
  );
  const link = ({ to, label }: { to: keyof typeof ROUTER_LINKS; label: string }) => {
    const href = ROUTER_LINKS[to];
    if (!href) return null;
    return (
      <div className={styles.link}>
        <ButtonLink
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          theme="black"
          size="small"
        >
          {label}
        </ButtonLink>
      </div>
    );
  };

  return (
    <div className={shared.page}>
      <section className={shared.hero}>
        <div>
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
        </div>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.requirements.heading}</h2>
        <ul className={shared.list}>
          {content.requirements.items.map((item) => (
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
        <h2 className={shared.heading}>{content.steps.heading}</h2>
        <ol className={`${shared.steps} ${styles.steps}`}>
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
              <p className={shared.stepText}>
                <LandingText
                  text={step.text}
                  locale={locale}
                />
              </p>
              {step.link && link(step.link)}
              {step.command && command(step.command)}
            </li>
          ))}
        </ol>
      </section>

      <section className={shared.block}>
        <h2 className={shared.heading}>{content.manage.heading}</h2>
        <ul className={styles.manage}>
          {content.manage.items.map((item) => (
            <li key={item.command}>
              <p className={shared.stepText}>{item.text}</p>
              {command(item.command)}
            </li>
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

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(content.faq)) }}
      />
    </div>
  );
}
