// A post's FAQ section (src/lib/blog/parseArticle.ts) becomes the questions of its FAQPage JSON-LD:
// the H3 with the language's FAQ title, each question a bold paragraph, the answer what follows it.
import { expect, test } from './fixtures';
import { FAQ_SECTION_TITLES, parseArticleMarkdown } from '@/lib/blog/parseArticle';

const FRONT_MATTER = '---\ntitle: "A post"\n---\n\nThe intro.\n\n';

test.describe('the FAQ of a blog post', () => {
  test('is read from the FAQ section, with the text the page shows', () => {
    const { faq, blocks } = parseArticleMarkdown(
      `${FRONT_MATTER}### Where the block is\n\n**Not a question here.**\n\nBody.\n\n` +
        '### Frequently asked questions\n\n' +
        '**Why is the page blocked?**\n\nThe network filters it. See [the guide](/blog/guide).\n\n' +
        '**What can I do?**\n\nTwo things:\n\n- Ask the `IT desk`.\n- Use your own network.\n\n' +
        '**A question without an answer**\n\n' +
        '---\n\nThe closing paragraph is not an answer.\n',
    );
    expect(faq).toEqual([
      { question: 'Why is the page blocked?', answer: 'The network filters it. See the guide.' },
      { question: 'What can I do?', answer: 'Two things: Ask the IT desk. Use your own network.' },
    ]);
    // The section is still shown as one, so the questions are visible on the page.
    expect(blocks.map((b) => (b.type === 'section' ? b.title : b.type))).toEqual([
      'intro',
      'Where the block is',
      'Frequently asked questions',
    ]);
  });

  for (const [locale, title] of Object.entries(FAQ_SECTION_TITLES)) {
    test(`is found under the ${locale} title`, () => {
      const { faq } = parseArticleMarkdown(`${FRONT_MATTER}### ${title}\n\n**Q?**\n\nA.\n`);
      expect(faq).toEqual([{ question: 'Q?', answer: 'A.' }]);
    });
  }

  test('is empty for a post without an FAQ section', () => {
    const { faq } = parseArticleMarkdown(`${FRONT_MATTER}### Questions people ask\n\n**Q?**\n\nA.\n`);
    expect(faq).toEqual([]);
  });
});
