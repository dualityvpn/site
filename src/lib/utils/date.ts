// user-api datetimes are UTC without an offset (`2026-11-12T19:00:00.000500`).
export function parseUtc(value: string): Date {
  return new Date(/(Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value}Z`);
}
