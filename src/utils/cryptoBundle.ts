import type { EncryptedGiftEnvelope, GiftPayload } from '../types';

const PBKDF2_ITERATIONS = 150_000;

/**
 * Normalizes the couple's Special Code so minor spacing, hyphens, or case differences
 * between spouses never cause frustrating unlock failures.
 */
export function normalizePasscode(rawCode: string): string {
  return rawCode
    .trim()
    .toUpperCase()
    .replace(/[\s\-_]+/g, '');
}

export function generateRomanticPasscode(): string {
  const wordsA = ['MISTLETOE', 'STARLIGHT', 'EVERGREEN', 'SNOWFALL', 'FIREPLACE', 'COCOA', 'CINNAMON', 'CANDLE'];
  const wordsB = ['KISS', 'HEART', 'PROMISE', 'SPARK', 'WALTZ', 'CABIN', 'FOREVER', 'RIBBON'];
  const pickA = wordsA[Math.floor(Math.random() * wordsA.length)];
  const pickB = wordsB[Math.floor(Math.random() * wordsB.length)];
  const digits = String(Math.floor(10 + Math.random() * 89));
  return `${pickA}-${pickB}-${digits}`;
}

function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(u8.byteLength);
  copy.set(u8);
  return copy.buffer;
}

/**
 * Chunked binary-to-Base64 helper (avoids call-stack overflow and never passes
 * multi-byte UTF-8 TextDecoder output into btoa).
 */
export function bytesToBase64(bytes: Uint8Array): string {
  const CHUNK_SIZE = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const slice = bytes.subarray(i, i + CHUNK_SIZE);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const cleaned = base64.trim().replace(/\s+/g, '');
  const binary = atob(cleaned);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function compressBytes(input: Uint8Array): Promise<{ bytes: Uint8Array; compressed: boolean }> {
  if (typeof CompressionStream === 'undefined') {
    return { bytes: input, compressed: false };
  }
  try {
    const stream = new Blob([toArrayBuffer(input)]).stream().pipeThrough(new CompressionStream('gzip'));
    const ab = await new Response(stream).arrayBuffer();
    return { bytes: new Uint8Array(ab), compressed: true };
  } catch {
    return { bytes: input, compressed: false };
  }
}

async function decompressBytes(input: Uint8Array, compressed: boolean): Promise<Uint8Array> {
  if (!compressed) return input;
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser lacks gzip DecompressionStream support.');
  }
  const stream = new Blob([toArrayBuffer(input)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

async function deriveAesKey(normalizedCode: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encoder.encode(`ALL-OUR-LOVE:${normalizedCode}`)),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptGiftPayload(
  payload: GiftPayload,
  passcode: string,
  hint?: string
): Promise<EncryptedGiftEnvelope> {
  const normalized = normalizePasscode(passcode);
  if (normalized.length < 4) {
    throw new Error('Please choose a Special Code with at least 4 letters or numbers.');
  }

  const encoder = new TextEncoder();
  const rawUtf8 = encoder.encode(JSON.stringify(payload));
  const { bytes: packedBytes, compressed } = await compressBytes(rawUtf8);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(normalized, salt);

  const cipherAb = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(packedBytes)
  );

  const hasPhotos =
    payload.days.some((d) => Boolean(d.photoJpegDataUrl)) || Boolean(payload.day25.photoJpegDataUrl);

  return {
    magic: 'ALL-OUR-LOVE-V1',
    giftId: payload.giftId,
    year: payload.year,
    senderName: payload.senderName.trim() || 'Your Spouse',
    recipientName: payload.recipientName.trim() || 'My Love',
    createdAtIso: payload.createdAtIso,
    hasPhotos,
    strictDecemberLock: payload.strictDecemberLock,
    compressed,
    saltBase64: bytesToBase64(salt),
    ivBase64: bytesToBase64(iv),
    ciphertextBase64: bytesToBase64(new Uint8Array(cipherAb)),
    hint: hint?.trim() || undefined,
  };
}

export async function decryptGiftEnvelope(
  envelope: EncryptedGiftEnvelope,
  passcode: string
): Promise<GiftPayload> {
  if (envelope.magic !== 'ALL-OUR-LOVE-V1') {
    throw new Error('This file is not a valid All Our Love gift bundle.');
  }

  const normalized = normalizePasscode(passcode);
  if (!normalized) {
    throw new Error('Please enter the Special Code your spouse shared with you.');
  }

  const salt = base64ToBytes(envelope.saltBase64);
  const iv = base64ToBytes(envelope.ivBase64);
  const ciphertext = base64ToBytes(envelope.ciphertextBase64);

  let decryptedAb: ArrayBuffer;
  try {
    const key = await deriveAesKey(normalized, salt);
    decryptedAb = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(ciphertext)
    );
  } catch (err) {
    throw new Error(
      'That Special Code didn’t unlock this gift. Double-check the code with your spouse!',
      { cause: err }
    );
  }

  const unpacked = await decompressBytes(new Uint8Array(decryptedAb), envelope.compressed);
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const jsonText = decoder.decode(unpacked);
  const parsed = JSON.parse(jsonText) as GiftPayload;

  if (!parsed || !Array.isArray(parsed.days) || parsed.days.length !== 24) {
    throw new Error('Decoded gift story appears incomplete.');
  }

  return parsed;
}

export function serializeEnvelopeToFile(envelope: EncryptedGiftEnvelope): File {
  const safeRecipient = envelope.recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'beloved';
  const filename = `for-${safeRecipient}-${envelope.year}.allourlove`;
  const json = JSON.stringify(envelope, null, 2);
  return new File([json], filename, { type: 'application/octet-stream' });
}

export function encodeCompactTextToken(envelope: EncryptedGiftEnvelope): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(JSON.stringify(envelope));
  return `AOL1:${bytesToBase64(bytes)}`;
}

export function parseEnvelopeInput(rawText: string): EncryptedGiftEnvelope {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('AOL1:')) {
    const bytes = base64ToBytes(trimmed.slice(5));
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return JSON.parse(json) as EncryptedGiftEnvelope;
  }
  return JSON.parse(trimmed) as EncryptedGiftEnvelope;
}

export async function shareGiftDeviceToDevice(envelope: EncryptedGiftEnvelope): Promise<'shared' | 'downloaded'> {
  const file = serializeEnvelopeToFile(envelope);
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    try {
      if (nav.canShare({ files: [file] })) {
        await nav.share({
          title: `All Our Love — 24 Days of Us (${envelope.year})`,
          text: `${envelope.senderName} wrapped 24 days of Christmas love notes for ${envelope.recipientName}! Open this file in All Our Love and unlock it with our Special Code.`,
          files: [file],
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
    }
  }

  downloadGiftFile(file);
  return 'downloaded';
}

export function downloadGiftFile(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}
