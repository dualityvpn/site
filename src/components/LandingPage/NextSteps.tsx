import { Link } from '@/i18n/routing';
import type { LandingUi } from '@/lib/landing/content';
import styles from './LandingPage.module.scss';

/** The links every landing page and hub ends with: download, plans, server locations, home. */
export default function NextSteps({ ui }: { ui: LandingUi }) {
  return (
    <section className={styles.section}>
      <h2>{ui.nextHeading}</h2>
      <ul className={styles.nextSteps}>
        <li>
          <Link href="/download">{ui.links.download}</Link>
        </li>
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
