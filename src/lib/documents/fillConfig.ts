import { SITE_URL, SUPPORT_EMAIL } from '@/lib/config/config';

// The texts under content/ do not write the site's address or the support address. They write a
// token, filled from the configuration (lib/config/) when the text is read at build time:
//   {{site.url}}       NEXT_PUBLIC_SITE_URL, no trailing slash
//   {{support.email}}  NEXT_PUBLIC_SUPPORT_EMAIL; empty when it is not set
const VALUES: Record<string, string> = {
  'site.url': SITE_URL,
  'support.email': SUPPORT_EMAIL ?? '',
};

const TOKEN = /\{\{(site|support)\.[a-z]+\}\}/g;

/** Replace the configuration tokens of a text; an unknown one stops the build. */
export function fillConfig(text: string): string {
  return text.replace(TOKEN, (token) => {
    const value = VALUES[token.slice(2, -2)];
    if (value === undefined) throw new Error(`Unknown configuration token: ${token}`);
    return value;
  });
}
