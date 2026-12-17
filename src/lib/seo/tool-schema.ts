/** One question of a page's FAQ, as the page shows it. */
export type FaqEntry = { question: string; answer: string };

/**
 * Structured data of a free tool page: the tool as a WebApplication, free to use, and the FAQ
 * the page shows.
 */
export function toolSchema(pageUrl: string, tool: { name: string; description: string }, faq: readonly FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${pageUrl}#tool`,
        name: tool.name,
        url: pageUrl,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Web Browser',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: tool.description,
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: answer,
          },
        })),
      },
    ],
  };
}
