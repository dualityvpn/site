import Image from 'next/image';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** The app's screens under the three steps, in their order. */
const STEP_IMAGES = [
  '/assets/images/sections/usage/card-1.jpg',
  '/assets/images/sections/usage/card-2.jpg',
  '/assets/images/sections/usage/card-3.jpg',
];

/** Download, pick a plan, pick a server: a card per step, the app's screen peeking from its bottom. */
const StepsSection = () => {
  const t = useTranslations('Home.Steps');
  const cards = t.raw('cards') as { title: string; text: string }[];

  return (
    <>
      <h2 className={clsx(bento.sectionTitle, bento.span12, styles.stepsTitle)}>{t('title')}</h2>
      {cards.map((card, index) => (
        <Card
          key={card.title}
          theme="white"
          className={clsx(bento.card, bento.outlined, bento.span4, styles.step)}
        >
          <span className={bento.number}>{index + 1}</span>
          <h3 className={clsx(bento.cardTitle, styles.stepTitle)}>{card.title}</h3>
          <p className={bento.cardText}>{card.text}</p>
          {STEP_IMAGES[index] && (
            <Image
              src={STEP_IMAGES[index]}
              alt=""
              width={418}
              height={460}
              sizes="(max-width: 768px) 80vw, 300px"
              className={styles.stepImage}
            />
          )}
        </Card>
      ))}
    </>
  );
};

export default StepsSection;
