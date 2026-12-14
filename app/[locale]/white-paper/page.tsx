import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import styles from './page.module.scss';
import { DescriptionList } from '@/components/DescriptionList/DescriptionList';
import { getPageMetadata } from '@/lib/metadata';
import { getSiteDocument } from '@/lib/documents/getDocument';

export const generateMetadata = () => getPageMetadata('whitePaper');

export default function WhitePaper() {
  const paper = getSiteDocument('white-paper');

  return (
    <>
      <TitleBlurredText
        text={paper.title.en}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        size={'small'}
        className={styles.header}
      />

      <DescriptionList items={paper.items.en} />
    </>
  );
}
