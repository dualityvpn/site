import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import { countryFlag } from '@/data/server-locations';
import bento from '@/styles/bento.module.scss';
import { EXAMPLE_COUNTRIES, regionName, type FeatureBlock } from './content';
import styles from '../page.module.scss';

/** The three ways to route, numbered, each card in its own colour. */
const STEPS = [
  { id: 'advancedGeo', theme: 'white' },
  { id: 'excludeCountries', theme: 'gray' },
  { id: 'trafficDirection', theme: 'black' },
] as const;

/** A switch that is on: the "current country" setting of the app. */
const SwitchOn = () => (
  <span className={styles.switchOn}>
    <span className={styles.switchKnob} />
  </span>
);

/** One switch for the own country, Bypass and Direction: what each does, with a picture in pills. */
const StepsSection = () => {
  const t = useTranslations('RoutingPage');
  const locale = useLocale();
  const blocks = t.raw('featureBlocks') as FeatureBlock[];
  const name = (iso2: string) => `${countryFlag(iso2)} ${regionName(locale, iso2)}`;

  return (
    <>
      {STEPS.map(({ id, theme }, index) => {
        const block = blocks.find((b) => b.id === id);
        if (!block) return null;
        const onBlack = theme === 'black';
        return (
          <Card
            key={id}
            theme={theme}
            className={clsx(bento.card, bento.span4, theme === 'white' && bento.outlined, styles.step)}
          >
            <span className={clsx(bento.number, onBlack && bento.numberOnBlack)}>{index + 1}</span>
            <h2 className={clsx(bento.cardTitle, styles.stepTitle)}>{block.title}</h2>
            <p className={clsx(bento.cardText, styles.prose, onBlack && bento.onBlack)}>{block.body}</p>
            {block.bullets && (
              <ul className={clsx(bento.checklist, styles.stepList)}>
                {block.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
            <div
              className={styles.stepPicture}
              aria-hidden="true"
            >
              {id === 'advancedGeo' && (
                <span className={styles.stepPill}>
                  <SwitchOn />
                  {name(EXAMPLE_COUNTRIES.home)}
                </span>
              )}
              {id === 'excludeCountries' && (
                <>
                  <span className={clsx(styles.stepPill, styles.stepPillWhite)}>{name(EXAMPLE_COUNTRIES.home)}</span>
                  <span className={clsx(styles.stepPill, styles.stepPillWhite)}>{name(EXAMPLE_COUNTRIES.bank)}</span>
                  <span className={clsx(styles.stepPill, styles.stepPillBlack)}>+</span>
                </>
              )}
              {id === 'trafficDirection' && (
                <span className={clsx(styles.stepPill, styles.stepPillWhite)}>
                  {name(EXAMPLE_COUNTRIES.direction)} <span className={styles.direction}>⇄</span>{' '}
                  {countryFlag(EXAMPLE_COUNTRIES.direction)}
                </span>
              )}
            </div>
          </Card>
        );
      })}
    </>
  );
};

export default StepsSection;
