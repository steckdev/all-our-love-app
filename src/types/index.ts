export type ChapterId = 'sparks' | 'dating' | 'anchor' | 'forever';

export type RelationshipRole = 'spouse' | 'partner' | 'fiance' | 'loved_one';

export type MemoryHorizon = 'this_year' | 'our_lifetime' | 'appreciation';

export type MoodReaction =
  | 'teary'
  | 'butterflies'
  | 'laughing'
  | 'cozy'
  | 'grateful';

export interface DayEntry {
  day: number; // 1..24
  chapter: ChapterId;
  horizon: MemoryHorizon;
  prompt: string;
  headline: string;
  envelopeWhisper?: string; // Sweet 1-line teaser on the outside of the sealed envelope
  story: string;
  memoryDateLabel?: string;
  photoJpegDataUrl?: string; // Silently encoded compact JPEG data URL
  photoCaption?: string;
  dateNightMicroIdea?: string;
}

export interface Day25Finale {
  headline: string;
  dedicationLetter: string;
  christmasGiftClueOrPromise: string;
  photoJpegDataUrl?: string;
}

export interface GiftPayload {
  version: 1;
  giftId: string;
  year: number;
  createdAtIso: string;
  senderName: string;
  recipientName: string;
  relationshipRole?: RelationshipRole;
  coupleNickname?: string;
  relationshipMilestone?: string;
  strictDecemberLock: boolean;
  days: DayEntry[]; // 24 entries (1..24)
  day25: Day25Finale;
}

export interface EncryptedGiftEnvelope {
  magic: 'ALL-OUR-LOVE-V1';
  giftId: string;
  year: number;
  senderName: string;
  recipientName: string;
  createdAtIso: string;
  hasPhotos: boolean;
  strictDecemberLock: boolean;
  compressed: boolean;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  hint?: string;
}

export interface RecipientReflection {
  day: number;
  unwrappedAtIso: string;
  unwrappedPlainDate: string; // YYYY-MM-DD
  mood?: MoodReaction;
  note: string;
  reflectionPhotoJpegDataUrl?: string;
  updatedAtIso?: string;
}

export interface DeviceBindingSignature {
  giftId: string;
  deviceId: string;
  boundAtEpochMs: number;
  boundPlainDate: string;
  ianaTimeZone: string;
  lastVerifiedEpochMs: number;
  lastVerifiedPlainDate: string;
  hmacHex: string;
}

export interface UnlockedGiftRecord {
  payload: GiftPayload;
  binding: DeviceBindingSignature;
  reflections: Record<number, RecipientReflection>;
  isShowcase?: boolean;
}

export type AppTab = 'journey' | 'studio' | 'exchange' | 'book';
