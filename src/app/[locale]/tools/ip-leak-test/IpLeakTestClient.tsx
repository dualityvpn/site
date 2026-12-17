'use client';

import { useEffect, useState } from 'react';
import { detectWebRtcIpsRepeated, isPrivateIp, WEBRTC_PROBES } from '@/lib/utils/webrtc';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';
import LeakTest from '@/components/LeakTest/LeakTest';
import ResultCard from '@/components/LeakTest/ResultCard';
import Verdict from '@/components/LeakTest/Verdict';
import styles from '@/components/LeakTest/LeakTest.module.scss';
import { DNS_LEAK_TEST_ENABLED, DNS_LEAK_TEST_PATH } from '@/data/tools';

type WhoamiResponse = {
  ip: string;
  country: string | null;
  region: string | null;
  city: string | null;
  userAgent: string | null;
  acceptLanguage: string | null;
  timestamp: string;
};

export default function IpLeakTestClient() {
  const t = useTranslations('IpLeakTest');
  const [data, setData] = useState<WhoamiResponse | null>(null);
  const [webrtcIps, setWebrtcIps] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const run = async () => {
    setLoading(true);
    setFailed(false);
    setWebrtcIps(null);
    try {
      const [whoamiRes, rtcIps] = await Promise.all([
        fetch('/api/whoami', { cache: 'no-store' }).then((r) => r.json()),
        detectWebRtcIpsRepeated(),
      ]);
      setData(whoamiRes);
      setWebrtcIps(rtcIps);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    run();
  }, []);

  const publicIp = data?.ip;
  const publicWebRtc = (webrtcIps || []).filter((ip) => !isPrivateIp(ip));
  const localWebRtc = (webrtcIps || []).filter((ip) => isPrivateIp(ip));
  // More than one public IPv4 address over WebRTC, or WebRTC and the page seeing different
  // addresses of which several exist: the connections are spread over several servers.
  const publicWebRtcV4 = publicWebRtc.filter((ip) => !ip.includes(':'));
  const rotating = publicWebRtcV4.length > 1;
  const leakDetected =
    !!publicIp && publicWebRtc.length > 0 && !publicWebRtc.some((ip) => ip === publicIp) && !rotating;

  return (
    <LeakTest
      title={t('title')}
      intro={t('intro')}
      results={
        <>
          <ResultCard heading={t('serverHeading')}>
            {loading && <p className={styles.pending}>{t('checking')}</p>}
            {!loading && data && (
              <>
                <p className={clsx(styles.mono, styles.address)}>{data.ip}</p>
                <p className={styles.detail}>
                  {t('location', {
                    country: data.country || '—',
                    region: data.region || '—',
                    city: data.city || '—',
                  })}
                </p>
              </>
            )}
          </ResultCard>

          <ResultCard heading={t('webrtcHeading')}>
            {loading && <p className={styles.pending}>{t('probing')}</p>}
            {!loading && webrtcIps && webrtcIps.length === 0 && <p className={styles.pending}>{t('webrtcNone')}</p>}
            {!loading && publicWebRtc.length > 0 && (
              <>
                <strong className={styles.listLabel}>{t('publicIps')}</strong>
                <ul className={clsx(styles.list, styles.mono)}>
                  {publicWebRtc.map((ip) => (
                    <li key={ip}>{ip}</li>
                  ))}
                </ul>
              </>
            )}
            {!loading && localWebRtc.length > 0 && (
              <>
                <strong className={styles.listLabel}>{t('localIps')}</strong>
                <ul className={clsx(styles.list, styles.mono)}>
                  {localWebRtc.map((ip) => (
                    <li key={ip}>{ip}</li>
                  ))}
                </ul>
              </>
            )}
          </ResultCard>
        </>
      }
      verdict={
        !loading && (
          <Verdict
            tone={leakDetected ? 'warn' : 'ok'}
            title={leakDetected ? t('leakTitle') : rotating ? t('rotatingTitle') : t('cleanTitle')}
          >
            {leakDetected
              ? t('leakText')
              : rotating
                ? t('rotatingText', { probes: WEBRTC_PROBES, count: publicWebRtcV4.length })
                : t('cleanText')}
          </Verdict>
        )
      }
      error={failed ? t('error') : undefined}
      run={{ onClick: run, running: loading, label: t('runAgain'), runningLabel: t('running') }}
      related={
        DNS_LEAK_TEST_ENABLED &&
        t.rich('related', { link: (chunks) => <Link href={DNS_LEAK_TEST_PATH}>{chunks}</Link> })
      }
      note={t.rich('storage', { code: (chunks) => <code>{chunks}</code> })}
    >
      <h2>{t('howHeading')}</h2>
      <p>{t('howIntro')}</p>
      <ol>
        <li>
          <strong>{t('howServerTitle')}</strong> {t.rich('howServerText', { code: (chunks) => <code>{chunks}</code> })}
        </li>
        <li>
          <strong>{t('howWebrtcTitle')}</strong> {t('howWebrtcText')}
        </li>
      </ol>

      <h2>{t('meaningHeading')}</h2>
      <p>{t.rich('meaningText', { em: (chunks) => <em>{chunks}</em> })}</p>
    </LeakTest>
  );
}
