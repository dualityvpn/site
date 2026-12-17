import clsx from 'clsx';
import type { Locale } from '@/i18n/locales';
import type { ToolContent } from '@/lib/tools/content';
import FaqItem from '@/components/FaqItem/FaqItem';
import LandingBlock from '@/components/LandingPage/LandingBlock';
import LandingText from '@/components/LandingPage/LandingText';

type Props = {
  /** The tool's explanations and FAQ from the private assets (`getToolContent`). */
  content: ToolContent;
  locale: Locale;
  /** Classes of the page around it: each section, a text section, its heading, the FAQ list. */
  classNames?: { section?: string; prose?: string; heading?: string; faq?: string };
};

/** The text under a free tool: its sections, then its FAQ, as the tool's FAQPage JSON-LD lists it. */
export default function ToolText({ content, locale, classNames = {} }: Props) {
  return (
    <>
      {content.sections.map((section) => (
        <section
          key={section.heading}
          className={clsx(classNames.section, classNames.prose)}
        >
          <h2 className={classNames.heading}>{section.heading}</h2>
          {section.blocks.map((block, i) => (
            <LandingBlock
              key={i}
              block={block}
              locale={locale}
            />
          ))}
        </section>
      ))}

      <section className={classNames.section}>
        <h2 className={classNames.heading}>{content.faqHeading}</h2>
        <div className={classNames.faq}>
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
    </>
  );
}
