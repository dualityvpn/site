import type { Locale } from '@/i18n/locales';
import type { LandingBlock as LandingBlockData } from '@/lib/landing/content';
import LandingText from './LandingText';

/** One block of a section of an operator's text: a paragraph, a subheading or a list, with its links. */
export default function LandingBlock({ block, locale }: { block: LandingBlockData; locale: Locale }) {
  switch (block.type) {
    case 'p':
      return (
        <p>
          <LandingText
            text={block.text}
            locale={locale}
          />
        </p>
      );
    case 'h3':
      return <h3>{block.text}</h3>;
    case 'ul':
    case 'ol': {
      const List = block.type;
      return (
        <List>
          {block.items.map((item) => (
            <li key={item}>
              <LandingText
                text={item}
                locale={locale}
              />
            </li>
          ))}
        </List>
      );
    }
  }
}
