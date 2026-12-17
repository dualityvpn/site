import { Link } from '@/i18n/routing';
import type { LandingLocale } from '@/data/landing-pages';
import { featuredLink, type LandingUi } from '@/lib/landing/content';
import styles from './LandingPage.module.scss';

type Props = {
  ui: LandingUi;
  /** The language of `ui`. */
  locale: LandingLocale;
  /** The path of the landing page that shows the links: it does not link to itself. */
  currentPath?: string;
};

/**
 * The links every landing page and hub ends with: download, plans, server locations, home, and the
 * page the language features (ui.<locale>.json `featured`), when it has one.
 */
export default function NextSteps({ ui, locale, currentPath }: Props) {
  const featured = featuredLink(ui, locale);
  return (
    <section className={styles.section}>
      <h2>{ui.nextHeading}</h2>
      <ul className={styles.nextSteps}>
        <li>
          <Link href="/download">{ui.links.download}</Link>
        </li>
        {featured && featured.path !== currentPath && (
          <li>
            <Link href={featured.path}>{featured.label}</Link>
          </li>
        )}
        <li>
          <Link href="/pricing">{ui.links.pricing}</Link>
        </li>
        <li>
          <Link href="/servers">{ui.links.servers}</Link>
        </li>
        <li>
          <Link href="/">{ui.links.home}</Link>
        </li>
      </ul>
    </section>
  );
}
