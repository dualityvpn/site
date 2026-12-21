import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { Link } from '@/i18n/routing';
import bento from '@/styles/bento.module.scss';
import type { MoreLink } from './content';
import styles from '../page.module.scss';

/** Posts and pages to read next. */
const MoreSection = () => {
  const t = useTranslations('RoutingPage.more');
  const links = t.raw('links') as MoreLink[];

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.span12, styles.more)}
    >
      <h2 className={bento.cardTitle}>{t('title')}</h2>
      <ul className={bento.pillLinks}>
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={bento.pillLink}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default MoreSection;
