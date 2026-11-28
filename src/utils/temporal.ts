import type { Temporal as TemporalNamespace } from 'temporal-polyfill';

type TemporalAPI = typeof TemporalNamespace;

let cachedTemporal: TemporalAPI | null = null;

/**
 * Ensures Temporal is available globally, dynamically loading temporal-polyfill
 * only when native browser Temporal support is absent.
 */
export async function ensureTemporal(): Promise<TemporalAPI> {
  if (cachedTemporal) return cachedTemporal;

  const g = globalThis as unknown as { Temporal?: TemporalAPI };
  if (typeof g.Temporal !== 'undefined') {
    cachedTemporal = g.Temporal;
    return cachedTemporal;
  }

  const mod = await import('temporal-polyfill');
  g.Temporal = mod.Temporal;
  cachedTemporal = mod.Temporal;
  return cachedTemporal;
}

export interface PlainCalendarSnapshot {
  isoDate: string; // YYYY-MM-DD
  year: number;
  month: number;
  day: number;
  ianaTimeZone: string;
}

export async function getDeviceCalendarSnapshot(
  overrideIsoDate?: string | null
): Promise<PlainCalendarSnapshot> {
  const Temporal = await ensureTemporal();
  const ianaTimeZone = Temporal.Now.timeZoneId();
  const plainDate = overrideIsoDate
    ? Temporal.PlainDate.from(overrideIsoDate)
    : Temporal.Now.plainDateISO();

  return {
    isoDate: plainDate.toString(),
    year: plainDate.year,
    month: plainDate.month,
    day: plainDate.day,
    ianaTimeZone,
  };
}

export async function comparePlainDates(isoA: string, isoB: string): Promise<number> {
  const Temporal = await ensureTemporal();
  const a = Temporal.PlainDate.from(isoA);
  const b = Temporal.PlainDate.from(isoB);
  return Temporal.PlainDate.compare(a, b);
}

export async function daysUntilDecemberFirst(
  targetYear: number,
  currentIsoDate: string
): Promise<number> {
  const Temporal = await ensureTemporal();
  const today = Temporal.PlainDate.from(currentIsoDate);
  const decFirst = Temporal.PlainDate.from({ year: targetYear, month: 12, day: 1 });
  const diff = today.until(decFirst, { largestUnit: 'days' });
  return diff.days;
}

export async function formatFriendlyPlainDate(isoDate: string): Promise<string> {
  const Temporal = await ensureTemporal();
  const d = Temporal.PlainDate.from(isoDate);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
