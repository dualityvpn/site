'use client';

import { useEffect } from 'react';
import { recordPartnerClick } from '@/app/actions/partner-click';

type Props = { code: string; slug: string };

/** Where the browser remembers that this tab counted the visit already. */
const seenKey = (code: string, slug: string) => `partner-click:${code}/${slug}`;

/**
 * Counts one visit of a tracked link (/r/<CODE>/<slug>) for the partner's cabinet. It runs in the browser, so
 * link previews and crawlers that do not run scripts are not counted, and once per tab session, so a reload
 * is not a second click. Nothing about the visitor is sent: the code and the slug only.
 */
export default function ClickBeacon({ code, slug }: Props) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(seenKey(code, slug))) return;
      sessionStorage.setItem(seenKey(code, slug), '1');
    } catch {
      // Storage refused (private mode): the visit is still counted, once per page load.
    }
    void recordPartnerClick(code, slug);
  }, [code, slug]);
  return null;
}
