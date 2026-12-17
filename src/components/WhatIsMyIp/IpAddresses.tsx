'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import CopyButton from '@/components/CopyButton/CopyButton';
import { detectWebRtcIps, isPrivateIp } from '@/lib/utils/webrtc';
import type { IpFamily } from '@/lib/types/ip';
import styles from './WhatIsMyIp.module.scss';

type Props = {
  /** The address the site saw the request come from (server-rendered), null when none. */
  serverIp: string | null;
  serverFamily: IpFamily | null;
  ipLeakTestPath: string;
};

type Row = { family: IpFamily; source: 'site' | 'browser'; addresses: string[] | null };

const familyOf = (ip: string): IpFamily => (ip.includes(':') ? 6 : 4);

/**
 * The visitor's IPv4 and IPv6 address. The family the site was reached over comes from the server
 * and is in the HTML; the site is reachable over one family only, so the other is the public
 * address the browser reports over WebRTC, or "not detected".
 */
export default function IpAddresses({ serverIp, serverFamily, ipLeakTestPath }: Props) {
  const t = useTranslations('WhatIsMyIp');
  // The public addresses the browser reports; null while it is asked.
  const [browserIps, setBrowserIps] = useState<string[] | null>(null);

  useEffect(() => {
    let current = true;
    detectWebRtcIps().then((ips) => {
      if (current) setBrowserIps(ips.filter((ip) => !isPrivateIp(ip)));
    });
    return () => {
      current = false;
    };
  }, []);

  const rows: Row[] = ([4, 6] as const).map((family) =>
    serverIp && family === serverFamily
      ? { family, source: 'site', addresses: [serverIp] }
      : { family, source: 'browser', addresses: browserIps?.filter((ip) => familyOf(ip) === family) ?? null },
  );
  // An address of the site's family that the browser reports besides the one the site saw.
  const otherIp = browserIps?.find((ip) => serverIp && familyOf(ip) === serverFamily && ip !== serverIp);

  return (
    <div className={styles.addresses}>
      {rows.map(({ family, source, addresses }) => (
        <div
          key={family}
          className={styles.address}
        >
          <span className={styles.family}>IPv{family}</span>
          {addresses === null && <span className={styles.pending}>{t('checking')}</span>}
          {addresses?.length === 0 && <span className={styles.missing}>{t('notDetected')}</span>}
          {addresses?.map((ip) => (
            <div
              key={ip}
              className={styles.valueRow}
            >
              <span
                className={styles.value}
                dir="ltr"
              >
                {ip}
              </span>
              <CopyButton
                value={ip}
                label={t('copyLabel', { family: `IPv${family}` })}
                className={styles.copy}
              />
            </div>
          ))}
          {addresses && addresses.length > 0 && (
            <span className={styles.source}>{source === 'site' ? t('seenBySite') : t('seenByBrowser')}</span>
          )}
        </div>
      ))}
      {otherIp && (
        <p className={styles.note}>
          {t.rich('otherAddress', {
            ip: otherIp,
            link: (chunks) => <Link href={ipLeakTestPath}>{chunks}</Link>,
          })}
        </p>
      )}
    </div>
  );
}
