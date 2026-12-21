import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import bento from '@/styles/bento.module.scss';
import type { TextSection } from './content';
import styles from '../page.module.scss';

/** The direct answer under the hero: a question as the heading and a few paragraphs. */
const AnswerSection = () => {
  const t = useTranslations('RoutingPage');
  const answer = t.raw('answer') as TextSection;

  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.span12, styles.answer)}
    >
      <h2 className={bento.cardTitle}>{answer.title}</h2>
      {answer.body.map((paragraph) => (
        <p
          key={paragraph}
          className={clsx(bento.cardText, styles.prose)}
        >
          {paragraph}
        </p>
      ))}
    </Card>
  );
};

export default AnswerSection;
