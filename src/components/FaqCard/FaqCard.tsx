import clsx from 'clsx';
import Card from '@/ui/Card/Card';
import FaqItem from '@/components/FaqItem/FaqItem';
import type { FaqEntry } from '@/lib/seo/schema';
import shared from '@/styles/shared.module.scss';
import bento from '@/styles/bento.module.scss';

type FaqCardProps = {
  /** The questions, filled: the page's FAQPage data is made of the same ones (faqPageJsonLd). */
  items: FaqEntry[];
  title: string;
  /** The title for screen readers only (the home page, whose cards above say what the questions are about). */
  hideTitle?: boolean;
  /** One column, for a card narrower than the page; two by default. */
  singleColumn?: boolean;
  /** The card's span on the bento grid and anything else the page adds. */
  className?: string;
};

/** The questions of a bento page in a white card, a line between them. */
export default function FaqCard({ items, title, hideTitle = false, singleColumn = false, className }: FaqCardProps) {
  return (
    <Card
      theme="white"
      className={clsx(bento.card, bento.outlined, bento.questions, className)}
    >
      <h2 className={hideTitle ? shared.visuallyHidden : clsx(bento.cardTitle, bento.questionsTitle)}>{title}</h2>
      <div className={clsx(bento.questionList, singleColumn && bento.questionListSingle)}>
        {items.map((item) => (
          <FaqItem
            key={item.question}
            title={item.question}
            variant="line"
          >
            <p className={bento.answer}>{item.answer}</p>
          </FaqItem>
        ))}
      </div>
    </Card>
  );
}
