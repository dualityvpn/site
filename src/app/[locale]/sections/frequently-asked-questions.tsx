'use client';

import SectionWithHeader from '@/ui/SectionWithHeader/SectionWithHeader';
import styles from './frequently-asked-questions.module.scss';
import FaqItem from '@/components/FaqItem/FaqItem';
import { useTranslations } from 'next-intl';
import { usePricing } from '@/components/PricingProvider/PricingProvider';
import { PLATFORM_LIST_PARAMS } from '@/lib/download/store-links';

type FaqRow = { question: string; answer: string };

const FrequentlyAskedQuestionsSection = () => {
  const t = useTranslations('Home.FAQ');
  // The answers may state the free allowance: its figures are message parameters (catalogue);
  // the platforms answer names Windows only when its download is configured.
  const allowance = usePricing().planCopy.free;
  const items = (t.raw('items') as FaqRow[]).map((item, i) => ({
    question: item.question,
    answer: t(`items.${i}.answer`, { ...allowance, ...PLATFORM_LIST_PARAMS }),
  }));

  return (
    <SectionWithHeader header={t('title')}>
      <div className={styles.list}>
        {items.map((item, i) => (
          <FaqItem
            key={item.question}
            title={item.question}
            defaultOpen={i === 0}
          >
            <p className={styles.answer}>{item.answer}</p>
          </FaqItem>
        ))}
      </div>
    </SectionWithHeader>
  );
};

export default FrequentlyAskedQuestionsSection;
