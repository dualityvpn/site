'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Checkbox from '@/ui/Checkbox/Checkbox';
import { useMainButton } from '@/lib/hooks/useTelegramButtons';
import { haptic, openSitePage } from '@/lib/telegram/webapp';
import { LEGAL_PATHS } from '@/lib/config/config';
import screen from '@/styles/telegram-screen.module.scss';
import styles from './TelegramTerms.module.scss';

type PolicyKey = keyof typeof LEGAL_PATHS;

const POLICIES: Array<{ key: PolicyKey; label: 'acceptTos' | 'acceptPrivacy' | 'acceptBandwidth' }> = [
  { key: 'tos', label: 'acceptTos' },
  { key: 'privacy', label: 'acceptPrivacy' },
  { key: 'bandwidth', label: 'acceptBandwidth' },
];

type TelegramTermsProps = {
  onAccept: () => Promise<void>;
};

// The three policies, accepted explicitly before first use.
export default function TelegramTerms({ onAccept }: TelegramTermsProps) {
  const t = useTranslations('TelegramMiniApp.terms');
  const locale = useLocale();
  const [checked, setChecked] = useState<Record<PolicyKey, boolean>>({ tos: false, privacy: false, bandwidth: false });
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const all = POLICIES.every((p) => checked[p.key]);

  const accept = async () => {
    if (!all || saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await onAccept();
      haptic('success');
    } catch {
      haptic('error');
      setFailed(true);
      setSaving(false);
    }
  };

  useMainButton({ text: t('accept'), onClick: accept, active: all, progress: saving });

  return (
    <div className={screen.screen}>
      <h1 className={screen.title}>{t('title')}</h1>
      <p className={screen.hint}>{t('intro')}</p>

      {/* Not a grey .section: ui/Checkbox's unchecked box is light grey and would vanish on it. */}
      <div className={styles.policies}>
        {POLICIES.map(({ key, label }) => (
          <div
            key={key}
            className={styles.policy}
          >
            <Checkbox
              id={`policy-${key}`}
              checked={checked[key]}
              onChange={(e) => setChecked((prev) => ({ ...prev, [key]: e.target.checked }))}
            >
              <span>{t(label)}</span>
            </Checkbox>
            <button
              type="button"
              className={screen.link}
              onClick={() => openSitePage(locale, LEGAL_PATHS[key])}
            >
              {t('read')}
            </button>
          </div>
        ))}
      </div>

      {failed && <p className={clsx(screen.notice, screen.danger)}>{t('failed')}</p>}
    </div>
  );
}
