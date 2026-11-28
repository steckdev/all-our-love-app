import type {
  DeviceBindingSignature,
  GiftPayload,
  RecipientReflection,
} from '../types';
import {
  comparePlainDates,
  daysUntilDecemberFirst,
  getDeviceCalendarSnapshot,
} from './temporal';

const DEVICE_SECRET_KEY = 'all-our-love:device-secret-v1';
const DEVICE_ID_KEY = 'all-our-love:device-id-v1';

function getOrCreateDeviceIdentity(): { deviceId: string; secretHex: string } {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  let secretHex = localStorage.getItem(DEVICE_SECRET_KEY);

  if (!deviceId) {
    deviceId = `dev-${crypto.randomUUID()}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  if (!secretHex) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    secretHex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(DEVICE_SECRET_KEY, secretHex);
  }
  return { deviceId, secretHex };
}

async function signDeviceState(message: string, secretHex: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyBytes = encoder.encode(secretHex);
  const keyBuf = new Uint8Array(keyBytes.byteLength);
  keyBuf.set(keyBytes);

  const msgBytes = encoder.encode(message);
  const msgBuf = new Uint8Array(msgBytes.byteLength);
  msgBuf.set(msgBytes);

  const hmacKey = await crypto.subtle.importKey(
    'raw',
    keyBuf.buffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', hmacKey, msgBuf.buffer);
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createDeviceBinding(giftId: string): Promise<DeviceBindingSignature> {
  const { deviceId, secretHex } = getOrCreateDeviceIdentity();
  const snap = await getDeviceCalendarSnapshot();
  const nowMs = Date.now();
  const canonical = `${giftId}|${deviceId}|${snap.isoDate}|${snap.ianaTimeZone}|${nowMs}`;
  const hmacHex = await signDeviceState(canonical, secretHex);

  return {
    giftId,
    deviceId,
    boundAtEpochMs: nowMs,
    boundPlainDate: snap.isoDate,
    ianaTimeZone: snap.ianaTimeZone,
    lastVerifiedEpochMs: nowMs,
    lastVerifiedPlainDate: snap.isoDate,
    hmacHex,
  };
}

export type SeasonWindow =
  | 'early-prep' // Before Nov 15
  | 'wrapping-season' // Nov 15 – Nov 30
  | 'advent-days' // Dec 1 – Dec 23
  | 'christmas-eve' // Dec 24
  | 'christmas-morning'; // Dec 25+

export interface CalendarEvaluation {
  effectivePlainDate: string; // YYYY-MM-DD
  friendlyDateLabel: string;
  seasonWindow: SeasonWindow;
  clockRollbackDetected: boolean;
  daysUntilDec1: number;
  maxUnlockedDay: number; // 0 before Dec 1, 1..24 during Dec
  canOpenBook: boolean; // Dec 24+
  canOpenDay25: boolean; // Dec 25+
  updatedBinding?: DeviceBindingSignature;
}

export async function evaluateSeasonalCalendar(
  targetYear: number,
  binding?: DeviceBindingSignature | null,
  urlOverrideDate?: string | null
): Promise<CalendarEvaluation> {
  const { secretHex } = getOrCreateDeviceIdentity();
  const isUrlOverridden = Boolean(urlOverrideDate);
  const snap = await getDeviceCalendarSnapshot(urlOverrideDate);
  const nowMs = Date.now();

  let clockRollbackDetected = false;
  let updatedBinding = binding ?? undefined;

  if (binding) {
    clockRollbackDetected =
      !isUrlOverridden && nowMs + 5 * 60_000 < binding.lastVerifiedEpochMs;

    if (!isUrlOverridden && !clockRollbackDetected) {
      const nextCanonical = `${binding.giftId}|${binding.deviceId}|${binding.boundPlainDate}|${snap.ianaTimeZone}|${nowMs}`;
      const nextHmac = await signDeviceState(nextCanonical, secretHex);
      updatedBinding = {
        ...binding,
        ianaTimeZone: snap.ianaTimeZone,
        lastVerifiedEpochMs: nowMs,
        lastVerifiedPlainDate: snap.isoDate,
        hmacHex: nextHmac,
      };
    }
  }

  const nov15Iso = `${targetYear}-11-15`;
  const dec1Iso = `${targetYear}-12-01`;
  const dec24Iso = `${targetYear}-12-24`;
  const dec25Iso = `${targetYear}-12-25`;

  const cmpNov15 = await comparePlainDates(snap.isoDate, nov15Iso);
  const cmpDec1 = await comparePlainDates(snap.isoDate, dec1Iso);
  const cmpDec24 = await comparePlainDates(snap.isoDate, dec24Iso);
  const cmpDec25 = await comparePlainDates(snap.isoDate, dec25Iso);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const friendlyDateLabel = `${monthNames[snap.month - 1]} ${snap.day}, ${snap.year}`;

  if (cmpDec1 < 0) {
    const until = await daysUntilDecemberFirst(targetYear, snap.isoDate);
    return {
      effectivePlainDate: snap.isoDate,
      friendlyDateLabel,
      seasonWindow: cmpNov15 < 0 ? 'early-prep' : 'wrapping-season',
      clockRollbackDetected,
      daysUntilDec1: Math.max(1, until),
      maxUnlockedDay: 0,
      canOpenBook: false,
      canOpenDay25: false,
      updatedBinding,
    };
  }

  const maxUnlockedDay =
    snap.year > targetYear || snap.month > 12 ? 24 : Math.min(24, Math.max(1, snap.day));

  let seasonWindow: SeasonWindow = 'advent-days';
  if (cmpDec25 >= 0) seasonWindow = 'christmas-morning';
  else if (cmpDec24 >= 0) seasonWindow = 'christmas-eve';

  return {
    effectivePlainDate: snap.isoDate,
    friendlyDateLabel,
    seasonWindow,
    clockRollbackDetected,
    daysUntilDec1: 0,
    maxUnlockedDay,
    canOpenBook: cmpDec24 >= 0,
    canOpenDay25: cmpDec25 >= 0,
    updatedBinding,
  };
}

export interface CherishedSummary {
  totalUnwrapped: number;
  reflectionsWritten: number;
  thisYearUnwrapped: number;
  lifetimeUnwrapped: number;
}

export function computeCherishedSummary(
  payload: GiftPayload,
  reflections: Record<number, RecipientReflection>
): CherishedSummary {
  const unwrappedDays = Object.keys(reflections).map(Number);
  const totalUnwrapped = unwrappedDays.length;
  const reflectionsWritten = Object.values(reflections).filter(
    (r) => r.note.trim().length > 0 || Boolean(r.reflectionPhotoJpegDataUrl)
  ).length;

  let thisYearUnwrapped = 0;
  let lifetimeUnwrapped = 0;

  for (const dNum of unwrappedDays) {
    const entry = payload.days[dNum - 1];
    if (!entry) continue;
    if (entry.horizon === 'this_year') thisYearUnwrapped++;
    else lifetimeUnwrapped++;
  }

  return {
    totalUnwrapped,
    reflectionsWritten,
    thisYearUnwrapped,
    lifetimeUnwrapped,
  };
}
