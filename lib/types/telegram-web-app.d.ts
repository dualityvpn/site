// The parts of https://telegram.org/js/telegram-web-app.js the site uses.
export type TelegramInvoiceStatus = 'paid' | 'cancelled' | 'failed' | 'pending';

export interface TelegramBottomButton {
  setParams(params: { text?: string; is_active?: boolean; is_visible?: boolean }): TelegramBottomButton;
  show(): TelegramBottomButton;
  hide(): TelegramBottomButton;
  showProgress(leaveActive?: boolean): TelegramBottomButton;
  hideProgress(): TelegramBottomButton;
  onClick(callback: () => void): TelegramBottomButton;
  offClick(callback: () => void): TelegramBottomButton;
}

export interface TelegramBackButton {
  show(): TelegramBackButton;
  hide(): TelegramBackButton;
  onClick(callback: () => void): TelegramBackButton;
  offClick(callback: () => void): TelegramBackButton;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { user?: { id: number; language_code?: string } };
  platform: string;
  MainButton: TelegramBottomButton;
  BackButton: TelegramBackButton;
  HapticFeedback?: { notificationOccurred(type: 'error' | 'success' | 'warning'): void };
  isVersionAtLeast(version: string): boolean;
  ready(): void;
  expand(): void;
  setHeaderColor?(color: string): void;
  setBackgroundColor?(color: string): void;
  openLink(url: string, options?: { try_instant_view?: boolean }): void;
  openTelegramLink(url: string): void;
  openInvoice(url: string, callback?: (status: TelegramInvoiceStatus) => void): void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}
