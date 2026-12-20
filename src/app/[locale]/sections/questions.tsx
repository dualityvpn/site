import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Card from '@/ui/Card/Card';
import FaqItem from '@/components/FaqItem/FaqItem';
import type { FaqEntry } from '@/lib/seo/schema';
import shared from '@/styles/shared.module.scss';
import styles from './home.module.scss';

type QuestionsSectionProps = {
  /** The questions of `Home.Questions`, filled (getFaqEntries): the page's FAQPage data is made of the same ones. */
  items: FaqEntry[];
};

/** The short FAQ of the home page, in two columns. */
const QuestionsSection = ({ items }: QuestionsSectionProps) => {
  const t = useTranslations('Home.FAQ');

  return (
    <Card
      theme="white"
      className={clsx(styles.card, styles.outlined, styles.span12, styles.questions)}
    >
      <h2 className={shared.visuallyHidden}>{t('title')}</h2>
      <div className={styles.questionList}>
        {items.map((item) => (
          <FaqItem
            key={item.question}
            title={item.question}
            variant="line"
          >
            <p className={styles.answer}>{item.answer}</p>
          </FaqItem>
        ))}
      </div>
    </Card>
  );
};

export default QuestionsSection;
