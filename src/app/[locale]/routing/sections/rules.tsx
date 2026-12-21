import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import bento from '@/styles/bento.module.scss';
import type { FeatureBlock, TextSection } from './content';
import styles from '../page.module.scss';

/** The own rules of Premium, with a rule in the app, and when routing is not enough. */
const RulesSection = () => {
  const t = useTranslations('RoutingPage');
  const rules = (t.raw('featureBlocks') as FeatureBlock[]).find((b) => b.id === 'countryRules');
  const notEnough = t.raw('final') as TextSection;

  return (
    <>
      {rules && (
        <Card
          theme="gray"
          className={clsx(bento.card, bento.span5, styles.rules)}
        >
          <h2 className={bento.cardTitle}>{rules.title}</h2>
          <p className={bento.cardText}>{rules.body}</p>
          <Image
            src="/assets/routing/country-rules.png"
            alt=""
            width={294}
            height={617}
            sizes="200px"
            className={clsx(bento.peek, styles.rulesPhone)}
          />
        </Card>
      )}
      <Card
        theme="white"
        className={clsx(bento.card, bento.outlined, bento.span7, styles.notEnough)}
      >
        <h2 className={bento.cardTitle}>{notEnough.title}</h2>
        {notEnough.body.map((paragraph) => (
          <p
            key={paragraph}
            className={clsx(bento.cardText, styles.prose)}
          >
            {paragraph}
          </p>
        ))}
      </Card>
    </>
  );
};

export default RulesSection;
