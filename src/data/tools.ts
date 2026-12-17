import { DNS_LEAK_API_URL } from '@/lib/config/config';

// The free tools under /tools. The DNS leak test needs its own service (DNS_LEAK_API_URL): without
// it the page is not built, and the sitemap, the footer and the other tools leave it out.

export const WHAT_IS_MY_IP_PATH = '/tools/what-is-my-ip';
export const IP_LEAK_TEST_PATH = '/tools/ip-leak-test';
export const DNS_LEAK_TEST_PATH = '/tools/dns-leak-test';

export const DNS_LEAK_TEST_ENABLED = DNS_LEAK_API_URL !== undefined;

/** The questions of the IP leak test's FAQ: keys `<topic>Question` and `<topic>Answer` under `IpLeakTest.schema`. */
export const IP_LEAK_FAQ_TOPICS = ['leak', 'how', 'store'] as const;
