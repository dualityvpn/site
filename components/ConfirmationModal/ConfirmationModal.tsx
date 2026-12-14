'use client';

import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import styles from './ConfirmationModal.module.css';
import Button from '@/ui/Button/Button';
import Card from '@/ui/Card/Card';
import { useTranslations } from 'next-intl';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  variant?: 'danger' | 'default';
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isLoading = false,
  variant = 'default',
}: ConfirmationModalProps) {
  const titleId = useId();
  const t = useTranslations('Common');
  if (!isOpen) return null;

  // Rendered into <body>: an ancestor with a transform (an animated section) would otherwise make
  // the fixed overlay relative to that section instead of the screen.
  return createPortal(
    <div className={styles.overlay} onClick={onCancel}>
      <div
        className={styles.modalContainer}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <Card theme="white">
          <div className={styles.modalContent}>
            <h2 id={titleId} className={styles.title}>{title}</h2>
            <p className={styles.message}>{message}</p>
            <div className={styles.buttonGroup}>
              <Button
                theme="white"
                size="medium"
                onClick={onCancel}
                disabled={isLoading}
              >
                {cancelText}
              </Button>
              <Button
                theme="black"
                size="medium"
                onClick={onConfirm}
                disabled={isLoading}
                className={variant === 'danger' ? styles.dangerButton : ''}
              >
                {isLoading ? t('processing') : confirmText}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>,
    document.body,
  );
}
