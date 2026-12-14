'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import InputField from '@/ui/Input/InputField';
import { useFormatDate } from '@/lib/hooks/useFormatDate';
import { useRequestPartnerPayout, useSetPartnerWallet } from '@/lib/hooks/usePartner';
import {
  PARTNER_ERROR,
  transactionUrl,
  walletSchema,
  type PartnerOverview,
  type PartnerPayoutView,
  type WalletValues,
} from '@/lib/types/partner';
import { money, usd } from './money';
import styles from './PartnerCabinet.module.scss';

type Props = { overview: PartnerOverview };

/** The wallet payouts go to, the payout request by state, and the payouts so far. */
export default function PayoutPanel({ overview }: Props) {
  const t = useTranslations('PartnerCabinet.payout');
  const [editing, setEditing] = useState(false);

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>{t('title')}</h2>
      {overview.wallet && !editing ? (
        <div className={styles.wallet}>
          <p className={styles.walletLabel}>{t('walletLabel')}</p>
          <p
            className={styles.walletAddress}
            translate="no"
          >
            {overview.wallet}
          </p>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setEditing(true)}
          >
            {t('changeWallet')}
          </button>
        </div>
      ) : (
        <>
          {overview.wallet_outdated && (
            <p
              className={styles.walletOutdated}
              role="status"
            >
              {t('walletOutdated')}
            </p>
          )}
          <WalletForm
            current={overview.wallet}
            onDone={() => setEditing(false)}
          />
        </>
      )}
      <PayoutState overview={overview} />
      {overview.payouts.length > 0 && <PayoutHistory payouts={overview.payouts} />}
    </div>
  );
}

/** Sets the address for USDC on Polygon (PoS). */
function WalletForm({ current, onDone }: { current: string | null; onDone: () => void }) {
  const t = useTranslations('PartnerCabinet.payout');
  const setWallet = useSetPartnerWallet();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<WalletValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: { wallet: current ?? '' },
  });

  const onSubmit = async (values: WalletValues) => {
    const result = await setWallet.mutateAsync(values);
    if (result.ok) return onDone();
    const invalid = result.code === PARTNER_ERROR.invalidWallet || result.status === 422;
    setError('wallet', { type: invalid ? 'invalid' : 'failed' });
  };

  return (
    <form
      className={styles.walletForm}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <InputField
        label={t('walletField')}
        placeholder="0x..."
        autoComplete="off"
        spellCheck={false}
        error={errors.wallet ? (errors.wallet.type === 'failed' ? t('walletFailed') : t('walletInvalid')) : undefined}
        {...register('wallet')}
      />
      <p className={styles.fieldHint}>{t('walletHint')}</p>
      <div className={styles.formActions}>
        <Button
          type="submit"
          theme="black"
          size="small"
          disabled={setWallet.isPending}
        >
          {setWallet.isPending ? t('saving') : t('saveWallet')}
        </Button>
        {current && (
          <button
            type="button"
            className={styles.textButton}
            onClick={onDone}
          >
            {t('cancel')}
          </button>
        )}
      </div>
    </form>
  );
}

/** What the partner can do about a payout now: wait for the minimum, request it, or wait for the open request. */
function PayoutState({ overview }: Props) {
  const t = useTranslations('PartnerCabinet.payout');
  const formatDate = useFormatDate();
  const requestPayout = useRequestPartnerPayout();
  const available = usd(overview.available_usd);
  const minimum = overview.minimum_payout_usd;
  const refused = requestPayout.data !== undefined && !requestPayout.data.ok;

  switch (overview.payout_state) {
    case 'requested': {
      const open = overview.payouts.find((payout) => payout.status === 'requested');
      return (
        <div className={clsx(styles.payoutState, styles.payoutPending)}>
          <p className={styles.payoutStateTitle}>
            {t('pendingTitle', { amount: money(open?.amount_usd ?? overview.requested_usd) })}
          </p>
          <p className={styles.payoutStateText}>
            {open ? t('pendingText', { date: formatDate(open.due_by) }) : t('pendingTextNoDate')}
          </p>
        </div>
      );
    }
    case 'available':
      return (
        <div className={clsx(styles.payoutState, styles.payoutReady)}>
          <p className={styles.payoutStateTitle}>{t('readyTitle', { amount: money(available) })}</p>
          <p className={styles.payoutStateText}>{t('readyText', { days: overview.payout_within_days })}</p>
          <Button
            theme="white"
            size="small"
            disabled={requestPayout.isPending}
            onClick={() => requestPayout.mutate(undefined)}
          >
            {requestPayout.isPending ? t('requesting') : t('request', { amount: money(available) })}
          </Button>
          {refused && (
            <p
              className={styles.payoutError}
              role="alert"
            >
              {t('requestFailed')}
            </p>
          )}
        </div>
      );
    case 'no_wallet':
    case 'below_minimum': {
      const progress = Math.min(Math.max(available / minimum, 0), 1);
      return (
        <div className={styles.payoutState}>
          <p className={styles.payoutStateTitle}>
            {t('progressTitle', { amount: money(Math.max(available, 0)), minimum: money(minimum) })}
          </p>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={minimum}
            aria-valuenow={Math.max(available, 0)}
          >
            <span
              className={styles.progressBar}
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p className={styles.payoutStateText}>
            {overview.payout_state === 'no_wallet' && available >= minimum
              ? t('noWalletText')
              : t('belowText', { minimum: money(minimum), days: overview.payout_delay_days })}
          </p>
        </div>
      );
    }
  }
}

/** The payouts so far, newest first. */
function PayoutHistory({ payouts }: { payouts: PartnerPayoutView[] }) {
  const t = useTranslations('PartnerCabinet.payout');
  const formatDate = useFormatDate();
  return (
    <div className={styles.history}>
      <h3 className={styles.historyTitle}>{t('historyTitle')}</h3>
      <ol className={styles.sales}>
        {payouts.map((payout) => (
          <li
            key={payout.uuid}
            className={styles.sale}
          >
            <div className={styles.saleMain}>
              <span className={styles.saleWhat}>{t(`status.${payout.status}`)}</span>
              <span className={styles.saleWhen}>
                {formatDate(payout.decided_at ?? payout.requested_at)}
                {payout.status === 'rejected' && payout.reason ? `: ${payout.reason}` : ''}
              </span>
              {payout.status === 'paid' && payout.tx_hash && (
                <a
                  className={styles.txLink}
                  href={transactionUrl(payout.tx_hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('transaction')}
                </a>
              )}
            </div>
            <span className={clsx(styles.saleAmount, payout.status === 'rejected' && styles.muted)}>
              {money(payout.amount_usd)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
