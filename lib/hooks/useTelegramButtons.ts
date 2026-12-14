'use client';

import { useEffect, useRef } from 'react';
import { getWebApp } from '@/lib/telegram/webapp';

type MainButtonOptions = {
  text: string;
  onClick: () => void;
  visible?: boolean;
  active?: boolean;
  progress?: boolean;
};

// Telegram's MainButton while the screen is mounted.
export function useMainButton({ text, onClick, visible = true, active = true, progress = false }: MainButtonOptions) {
  const handler = useRef(onClick);
  useEffect(() => {
    handler.current = onClick;
  }, [onClick]);

  useEffect(() => {
    const button = getWebApp()?.MainButton;
    if (!button) return;
    const listener = () => handler.current();
    button.onClick(listener);
    return () => {
      button.offClick(listener);
      button.hideProgress();
      button.hide();
    };
  }, []);

  useEffect(() => {
    const button = getWebApp()?.MainButton;
    if (!button) return;
    // Telegram throws on an empty button text, so it is only sent when there is one.
    const params = { is_active: active && !progress, is_visible: visible && Boolean(text) };
    button.setParams(text ? { ...params, text } : params);
    if (progress) button.showProgress(false);
    else button.hideProgress();
  }, [text, visible, active, progress]);
}

// Telegram's BackButton while the screen is mounted.
export function useBackButton(onBack: () => void) {
  const handler = useRef(onBack);
  useEffect(() => {
    handler.current = onBack;
  }, [onBack]);

  useEffect(() => {
    const button = getWebApp()?.BackButton;
    if (!button) return;
    const listener = () => handler.current();
    button.onClick(listener);
    button.show();
    return () => {
      button.offClick(listener);
      button.hide();
    };
  }, []);
}
