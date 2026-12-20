import type { Locale } from '@/i18n/locales';
import type { LandingSection as LandingSectionData } from '@/lib/landing/content';
import LandingBlock from './LandingBlock';
import styles from './LandingPage.module.scss';

/** One titled section of an operator's text: the h2 and its blocks. */
export default function LandingSection({ section, locale }: { section: LandingSectionData; locale: Locale }) {
  return (
    <section className={styles.section}>
      <h2>{section.heading}</h2>
      {section.blocks.map((block, i) => (
        <LandingBlock
          key={i}
          block={block}
          locale={locale}
        />
      ))}
    </section>
  );
}
