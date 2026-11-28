import type { GiftPayload, UnlockedGiftRecord } from '../types';
import { createBlankGiftDraft, TWENTY_FOUR_GUIDES } from '../data/prompts';

function normalizeGiftPayload(payload: GiftPayload): GiftPayload {
  return {
    ...payload,
    days: payload.days.map((d, idx) => ({
      ...d,
      horizon: d.horizon ?? TWENTY_FOUR_GUIDES[idx]?.defaultHorizon ?? 'our_lifetime',
    })),
  };
}

const DB_NAME = 'all-our-love-db';
const DB_VERSION = 1;
const STORE_KV = 'app_kv';

const KEY_STUDIO_DRAFT = 'studio-draft-v1';
const KEY_UNLOCKED_GIFT = 'active-unlocked-gift-v1';
const KEY_SAVED_PASSCODE = 'studio-passcode-v1';
const KEY_SAVED_HINT = 'studio-hint-v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_KV, 'readonly');
    const store = tx.objectStore(STORE_KV);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    const store = tx.objectStore(STORE_KV);
    store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    tx.objectStore(STORE_KV).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadStudioDraft(defaultYear: number): Promise<GiftPayload> {
  try {
    const existing = await idbGet<GiftPayload>(KEY_STUDIO_DRAFT);
    if (existing && Array.isArray(existing.days) && existing.days.length === 24) {
      return normalizeGiftPayload(existing);
    }
  } catch {
    // Fallback to fresh draft
  }
  return createBlankGiftDraft(defaultYear);
}

export async function saveStudioDraft(draft: GiftPayload): Promise<void> {
  await idbSet(KEY_STUDIO_DRAFT, draft);
}

export async function resetStudioDraft(year: number): Promise<GiftPayload> {
  const fresh = createBlankGiftDraft(year);
  await idbSet(KEY_STUDIO_DRAFT, fresh);
  return fresh;
}

export async function loadStudioSecretMeta(): Promise<{ passcode: string; hint: string }> {
  const passcode = (await idbGet<string>(KEY_SAVED_PASSCODE)) ?? '';
  const hint = (await idbGet<string>(KEY_SAVED_HINT)) ?? '';
  return { passcode, hint };
}

export async function saveStudioSecretMeta(passcode: string, hint: string): Promise<void> {
  await idbSet(KEY_SAVED_PASSCODE, passcode);
  await idbSet(KEY_SAVED_HINT, hint);
}

export async function loadUnlockedGift(): Promise<UnlockedGiftRecord | null> {
  try {
    const rec = await idbGet<UnlockedGiftRecord>(KEY_UNLOCKED_GIFT);
    if (!rec) return null;
    return {
      ...rec,
      payload: normalizeGiftPayload(rec.payload),
    };
  } catch {
    return null;
  }
}

export async function saveUnlockedGift(record: UnlockedGiftRecord): Promise<void> {
  await idbSet(KEY_UNLOCKED_GIFT, record);
}

export async function clearUnlockedGift(): Promise<void> {
  await idbDelete(KEY_UNLOCKED_GIFT);
}
