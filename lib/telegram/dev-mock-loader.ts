// The dev mock is loaded only with NODE_ENV=development and NEXT_PUBLIC_TELEGRAM_DEV_MOCK=1.
// Keep the condition next to import(): production builds fold it to null and drop the mock.
export const loadDevMock = () =>
  process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_TELEGRAM_DEV_MOCK === '1'
    ? import('./dev-mock')
    : null;

export const isTelegramDevMock = (): boolean => loadDevMock() !== null;
