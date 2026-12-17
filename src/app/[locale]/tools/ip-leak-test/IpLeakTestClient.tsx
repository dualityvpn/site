'use client';

import { useEffect, useState } from 'react';
import { detectWebRtcIpsRepeated, isPrivateIp, WEBRTC_PROBES } from '@/lib/utils/webrtc';
import { useTranslations } from 'next-intl';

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
    <article
      style={{
        maxWidth: 880,
        margin: '0 auto',
        padding: '64px 24px 96px',
        lineHeight: 1.6,
      }}
    >
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{t('title')}</h1>
      <p style={{ opacity: 0.75, marginBottom: '1.5rem' }}>{t('intro')}</p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
          marginTop: '1.5rem',
        }}
      >
        <section
          style={{
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 12,
            padding: '1.25rem 1.25rem 1rem',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', margin: '0 0 0.5rem' }}>{t('serverHeading')}</h2>
          {loading && <p style={{ opacity: 0.6 }}>{t('checking')}</p>}
          {!loading && data && (
            <>
              <p
                style={{
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: '1.25rem',
                  margin: '0 0 0.5rem',
                }}
              >
                {data.ip}
              </p>
              <p style={{ margin: 0, opacity: 0.75, fontSize: '0.9rem' }}>
                {t('location', {
                  country: data.country || '—',
                  region: data.region || '—',
                  city: data.city || '—',
                })}
              </p>
            </>
          )}
        </section>

        <section
          style={{
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 12,
            padding: '1.25rem 1.25rem 1rem',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', margin: '0 0 0.5rem' }}>{t('webrtcHeading')}</h2>
          {loading && <p style={{ opacity: 0.6 }}>{t('probing')}</p>}
          {!loading && webrtcIps && webrtcIps.length === 0 && <p style={{ opacity: 0.6 }}>{t('webrtcNone')}</p>}
          {!loading && publicWebRtc.length > 0 && (
            <>
              <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{t('publicIps')}</strong>
              <ul
                style={{
                  margin: '0 0 0.75rem 1rem',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                }}
              >
                {publicWebRtc.map((ip) => (
                  <li key={ip}>{ip}</li>
                ))}
              </ul>
            </>
          )}
          {!loading && localWebRtc.length > 0 && (
            <>
              <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{t('localIps')}</strong>
              <ul
                style={{
                  margin: '0 0 0 1rem',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  opacity: 0.85,
                }}
              >
                {localWebRtc.map((ip) => (
                  <li key={ip}>{ip}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {!loading && (
        <section
          style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            borderRadius: 12,
            background: leakDetected ? 'rgba(234,179,8,0.14)' : 'rgba(34,197,94,0.10)',
            border: `1px solid ${leakDetected ? 'rgba(234,179,8,0.45)' : 'rgba(34,197,94,0.35)'}`,
          }}
        >
          <h2 style={{ fontSize: '1.15rem', margin: '0 0 0.35rem' }}>
            {leakDetected ? t('leakTitle') : rotating ? t('rotatingTitle') : t('cleanTitle')}
          </h2>
          <p style={{ margin: 0 }}>
            {leakDetected
              ? t('leakText')
              : rotating
                ? t('rotatingText', { probes: WEBRTC_PROBES, count: publicWebRtcV4.length })
                : t('cleanText')}
          </p>
        </section>
      )}

      {failed && <p style={{ color: 'tomato', marginTop: '1rem' }}>{t('error')}</p>}

      <div style={{ marginTop: '1.5rem' }}>
        <button
          onClick={run}
          disabled={loading}
          style={{
            padding: '0.65rem 1.1rem',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.06)',
            color: 'inherit',
            cursor: loading ? 'wait' : 'pointer',
          }}
        >
          {loading ? t('running') : t('runAgain')}
        </button>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginTop: '2.5rem' }}>{t('howHeading')}</h2>
      <p>{t('howIntro')}</p>
      <ol>
        <li>
          <strong>{t('howServerTitle')}</strong> {t.rich('howServerText', { code: (chunks) => <code>{chunks}</code> })}
        </li>
        <li>
          <strong>{t('howWebrtcTitle')}</strong> {t('howWebrtcText')}
        </li>
      </ol>

      <h2 style={{ fontSize: '1.5rem', marginTop: '2rem' }}>{t('meaningHeading')}</h2>
      <p>{t.rich('meaningText', { em: (chunks) => <em>{chunks}</em> })}</p>

      <p style={{ opacity: 0.7, marginTop: '2rem', fontSize: '0.9rem' }}>
        {t.rich('storage', { code: (chunks) => <code>{chunks}</code> })}
      </p>
    </article>
  );
}
