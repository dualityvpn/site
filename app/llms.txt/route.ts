import { getLlmsTxt } from '@/lib/documents/getDocument';

// /llms.txt, rendered once at build time from content/llms.txt (the operator's text, put in
// place by scripts/fetch.sh). Its prices and addresses are tokens filled from duality-config
// and the configuration, so the price table cannot drift from the real prices.
export const dynamic = 'force-static';

export function GET() {
  return new Response(getLlmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
