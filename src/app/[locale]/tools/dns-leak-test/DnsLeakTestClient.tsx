'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import LeakTest from '@/components/LeakTest/LeakTest';
import ResultCard from '@/components/LeakTest/ResultCard';
import styles from '@/components/LeakTest/LeakTest.module.scss';
import { IP_LEAK_TEST_PATH, WHAT_IS_MY_IP_PATH } from '@/data/tools';
import { json } from '@/lib/utils/api';
import {
  createdDnsLeakTestSchema,
  dnsLeakTestResultSchema,
  type CreatedDnsLeakTest,
  type DnsResolver,
} from '@/lib/types/dns-leak';

// A lookup of a test name fails at once: the service answers that the name has no address. The
// timeout only covers a resolver that does not answer.
const LOOKUP_TIMEOUT_MS = 5000;
// A resolver may report to the service a moment after the browser has its answer (a second
// resolver of the same pool, a retry over TCP).
const SETTLE_MS = 1000;

type State = { phase: 'running' } | { phase: 'done'; resolvers: DnsResolver[] } | { phase: 'failed' };

/** Make the browser look up `host`. The request itself fails, as intended: the name has no address. */
async function lookUp(host: string): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
  try {
    await fetch(`https://${host}/`, {
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });
  } catch {
    // Expected: the lookup has reached the service, which is all the test needs.
  } finally {
    clearTimeout(timer);
  }
}

async function runTest(apiUrl: string): Promise<DnsResolver[]> {
  const created: CreatedDnsLeakTest = createdDnsLeakTestSchema.parse(
    await json<unknown>(await fetch(`${apiUrl}/v1/tests`, { method: 'POST', cache: 'no-store' })),
  );
  await Promise.all(created.hosts.map(lookUp));
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
  const result = dnsLeakTestResultSchema.parse(
    await json<unknown>(await fetch(`${apiUrl}/v1/tests/${created.id}`, { cache: 'no-store' })),
  );
  return result.resolvers;
}

type Props = {
  /** The DNS leak test service (DNS_LEAK_API_URL). */
  apiUrl: string;
  /** How to read the result, how the test works and the FAQ, rendered on the server (`ToolText`). */
  children: ReactNode;
};

export default function DnsLeakTestClient({ apiUrl, children }: Props) {
  const t = useTranslations('DnsLeakTest');
  const locale = useLocale();
  const [state, setState] = useState<State>({ phase: 'running' });

  const countryName = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    return (code: string) => names.of(code) ?? code;
  }, [locale]);

  const run = useCallback(async () => {
    setState({ phase: 'running' });
    try {
      setState({ phase: 'done', resolvers: await runTest(apiUrl) });
    } catch {
      setState({ phase: 'failed' });
    }
  }, [apiUrl]);

  useEffect(() => {
    run();
  }, [run]);

  const resolvers = state.phase === 'done' ? state.resolvers : [];

  return (
    <LeakTest
      title={t('title')}
      intro={t('intro')}
      results={
        <ResultCard heading={t('resolversHeading')}>
          {state.phase === 'running' && <p className={styles.pending}>{t('checking')}</p>}
          {state.phase === 'done' && resolvers.length === 0 && <p className={styles.pending}>{t('noResolvers')}</p>}
          {resolvers.length > 0 && (
            <ul className={styles.list}>
              {resolvers.map((resolver) => (
                <li key={resolver.ip}>
                  <span className={styles.mono}>{resolver.ip}</span>
                  <br />
                  <span className={styles.detail}>
                    {t('resolverDetail', {
                      network: resolver.organization ?? t('unknown'),
                      asn: resolver.asn ? `AS${resolver.asn}` : '—',
                      country: resolver.country ? countryName(resolver.country) : t('unknown'),
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ResultCard>
      }
      error={state.phase === 'failed' ? t('error') : undefined}
      run={{ onClick: run, running: state.phase === 'running', label: t('runAgain'), runningLabel: t('running') }}
      related={
        <>
          {t.rich('related', { link: (chunks) => <Link href={IP_LEAK_TEST_PATH}>{chunks}</Link> })}{' '}
          {t.rich('relatedAddress', { link: (chunks) => <Link href={WHAT_IS_MY_IP_PATH}>{chunks}</Link> })}
        </>
      }
      note={
        <>
          {t('storage')}{' '}
          {t.rich('attribution', {
            link: (chunks) => (
              <a
                href="https://db-ip.com"
                rel="noreferrer"
                target="_blank"
              >
                {chunks}
              </a>
            ),
          })}
        </>
      }
    >
      {children}
    </LeakTest>
  );
}
