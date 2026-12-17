import { DNS_LEAK_API_URL } from '@/lib/config/config';

// The free tools under /tools. The DNS leak test needs its own service (DNS_LEAK_API_URL): without
// it the page is not built, and the sitemap, the footer and the other tool leave it out.

export const IP_LEAK_TEST_PATH = '/tools/ip-leak-test';
export const DNS_LEAK_TEST_PATH = '/tools/dns-leak-test';

export const DNS_LEAK_TEST_ENABLED = DNS_LEAK_API_URL !== undefined;

/** The questions of each tool's FAQ: keys `<topic>Question` and `<topic>Answer` under `<Tool>.schema`. */
export const IP_LEAK_FAQ_TOPICS = ['leak', 'how', 'store'] as const;
export const DNS_LEAK_FAQ_TOPICS = ['leak', 'how', 'doh', 'fix', 'store'] as const;
