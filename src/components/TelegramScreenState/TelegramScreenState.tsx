'use client';

import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import styles from './TelegramScreenState.module.scss';

type TelegramScreenStateProps = { kind: 'loading' } | { kind: 'error'; message?: string; onRetry?: () => void };

export default function TelegramScreenState(props: TelegramScreenStateProps) {
  const t = useTranslations('TelegramMiniApp.common');

  if (props.kind === 'loading') {
    return (
      <p
        className={styles.state}
        role="status"
      >
        {t('loading')}
      </p>
    );
  }

  const { message, onRetry } = props;
  return (
    <div
      className={styles.state}
      role="alert"
    >
      <p>{message ?? t('error')}</p>
      {onRetry && (
        <Button
          theme="black"
          size="small"
          onClick={onRetry}
        >
          {t('retry')}
        </Button>
      )}
    </div>
  );
}
