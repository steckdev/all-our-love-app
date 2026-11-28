import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  PenLine,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { DayEntry, MoodReaction, RecipientReflection } from '../types';
import { CHAPTERS, HORIZON_META } from '../data/prompts';
import { encodePhotoToJpeg } from '../utils/imageEncoder';
import { playChime } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

export const MOOD_META: Record<
  MoodReaction,
  { label: string; emoji: string }
> = {
  teary: { label: 'Happy Tears', emoji: '🥹' },
  butterflies: { label: 'Butterflies', emoji: '🦋' },
  laughing: { label: 'Smiling', emoji: '😊' },
  cozy: { label: 'Cozy', emoji: '☕' },
  grateful: { label: 'Loved', emoji: '❤️' },
};

interface DayUnwrapModalProps {
  dayEntry: DayEntry | null;
  maxUnlockedDay?: number;
  onNavigateDay?: (dayNum: number) => void;
  senderName: string;
  recipientName: string;
  existingReflection?: RecipientReflection;
  currentPlainDate: string;
  onClose: () => void;
  onSaveReflection: (reflection: RecipientReflection) => Promise<void>;
  muted: boolean;
}

export const DayUnwrapModal: React.FC<DayUnwrapModalProps> = ({
  dayEntry,
  maxUnlockedDay = 24,
  onNavigateDay,
  senderName,
  recipientName,
  existingReflection,
  currentPlainDate,
  onClose,
  onSaveReflection,
  muted,
}) => {
  const [sealBroken, setSealBroken] = useState(Boolean(existingReflection));
  const [mood, setMood] = useState<MoodReaction | undefined>(
    existingReflection?.mood ?? 'grateful'
  );
  const [note, setNote] = useState(existingReflection?.note ?? '');
  const [reflectionPhoto, setReflectionPhoto] = useState<string | undefined>(
    existingReflection?.reflectionPhotoJpegDataUrl
  );
  const [photoBusy, setPhotoBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!dayEntry) return;
    setSealBroken(Boolean(existingReflection));
    setMood(existingReflection?.mood ?? 'grateful');
    setNote(existingReflection?.note ?? '');
    setReflectionPhoto(existingReflection?.reflectionPhotoJpegDataUrl);
    setSavedNotice(false);
  }, [dayEntry, existingReflection]);

  if (!dayEntry) return null;

  const chapter = CHAPTERS.find((c) => c.id === dayEntry.chapter);
  const horizonMeta = HORIZON_META[dayEntry.horizon ?? 'our_lifetime'];
  const canPrev = Boolean(onNavigateDay && dayEntry.day > 1);
  const canNext = Boolean(onNavigateDay && dayEntry.day < maxUnlockedDay);

  const handleBreakSeal = async () => {
    setSealBroken(true);
    playChime('unwrap', muted);
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#e11d48', '#fbbf24', '#fff1f2', '#059669'],
    });

    if (!existingReflection) {
      await onSaveReflection({
        day: dayEntry.day,
        unwrappedAtIso: new Date().toISOString(),
        unwrappedPlainDate: currentPlainDate,
        mood: mood ?? 'grateful',
        note: '',
      });
    }
  };

  const handleReflectionPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    try {
      const res = await encodePhotoToJpeg(file, 840, 130_000);
      setReflectionPhoto(res.jpegDataUrl);
      playChime('save', muted);
    } catch {
      // Ignore unreadable image
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSaveMemorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveReflection({
      day: dayEntry.day,
      unwrappedAtIso: existingReflection?.unwrappedAtIso ?? new Date().toISOString(),
      unwrappedPlainDate: existingReflection?.unwrappedPlainDate ?? currentPlainDate,
      mood,
      note,
      reflectionPhotoJpegDataUrl: reflectionPhoto,
      updatedAtIso: new Date().toISOString(),
    });
    playChime('save', muted);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <ModalDialog
      isOpen={Boolean(dayEntry)}
      onClose={onClose}
      title={`December ${dayEntry.day} • ${chapter?.roman ?? 'Advent'}`}
      subtitle={`From ${senderName} to ${recipientName}`}
      maxWidth="600px"
    >
      {/* Easy Backward & Forward Day Stepper Inside the Modal */}
      {onNavigateDay && maxUnlockedDay > 1 && (
        <div className="modal-day-stepper">
          <button
            type="button"
            className="stepper-nav-btn"
            disabled={!canPrev}
            onClick={() => onNavigateDay(dayEntry.day - 1)}
          >
            <ChevronLeft size={16} />
            <span>{dayEntry.day > 1 ? `Dec ${dayEntry.day - 1}` : 'Dec 1'}</span>
          </button>

          <span className="modal-day-count">
            Day {dayEntry.day} of {maxUnlockedDay} Unlocked
          </span>

          <button
            type="button"
            className="stepper-nav-btn"
            disabled={!canNext}
            onClick={() => onNavigateDay(dayEntry.day + 1)}
          >
            <span>
              {dayEntry.day < maxUnlockedDay ? `Dec ${dayEntry.day + 1}` : `Dec ${maxUnlockedDay}`}
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {!sealBroken ? (
        <div className="wax-unwrap-stage">
          <span className="eyebrow-pill">{horizonMeta.badge}</span>
          {dayEntry.envelopeWhisper && (
            <p className="envelope-whisper-quote">“{dayEntry.envelopeWhisper}”</p>
          )}
          <button
            type="button"
            className="wax-seal-unwrap-btn"
            onClick={handleBreakSeal}
            autoFocus
          >
            <img
              src="/assets/wax-seal-crest.png"
              alt=""
              className="wax-seal-hero-img"
            />
            <span className="wax-seal-cta-pill">
              <Sparkles size={16} /> Break Wax Seal
            </span>
          </button>
        </div>
      ) : (
        <div className="revealed-letter-flow">
          <article className="love-letter-sheet">
            <div className="letter-meta-top">
              <span className="letter-horizon-pill">{horizonMeta.shortLabel}</span>
              {dayEntry.memoryDateLabel && (
                <span className="letter-era-pill">{dayEntry.memoryDateLabel}</span>
              )}
            </div>

            <h2 className="letter-headline">
              {dayEntry.headline.trim() || `December ${dayEntry.day}, My Love`}
            </h2>

            {dayEntry.photoJpegDataUrl && (
              <figure className="letter-polaroid">
                <img
                  src={dayEntry.photoJpegDataUrl}
                  alt={dayEntry.photoCaption || `December ${dayEntry.day} memory`}
                />
                {dayEntry.photoCaption && (
                  <figcaption>{dayEntry.photoCaption}</figcaption>
                )}
              </figure>
            )}

            <div className="letter-body-text">
              {(
                dayEntry.story.trim() ||
                `Every December morning reminds me how grateful I am to walk through life married to you.`
              )
                .split('\n')
                .filter((para) => para.trim().length > 0)
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>

            <p className="letter-signoff">— Love, {senderName}</p>

            {dayEntry.dateNightMicroIdea && (
              <div className="micro-ritual-box">
                <Heart size={15} fill="currentColor" />
                <p>{dayEntry.dateNightMicroIdea}</p>
              </div>
            )}
          </article>

          <form className="reflection-journal-card" onSubmit={handleSaveMemorySubmit}>
            <span className="reflection-title">
              <PenLine size={15} /> Add {recipientName}’s Reflection (Prints in Our Book)
            </span>

            <fieldset className="mood-fieldset">
              <legend className="visually-hidden">Feeling</legend>
              <div className="mood-pills-row">
                {(Object.keys(MOOD_META) as MoodReaction[]).map((mKey) => {
                  const item = MOOD_META[mKey];
                  return (
                    <React.Fragment key={mKey}>
                      <input
                        type="radio"
                        id={`mood-${dayEntry.day}-${mKey}`}
                        name="moodReaction"
                        className="visually-hidden"
                        checked={mood === mKey}
                        onChange={() => setMood(mKey)}
                      />
                      <label
                        htmlFor={`mood-${dayEntry.day}-${mKey}`}
                        className="mood-pill-label"
                      >
                        <span aria-hidden="true">{item.emoji}</span> {item.label}
                      </label>
                    </React.Fragment>
                  );
                })}
              </div>
            </fieldset>

            <div className="field-group">
              <label htmlFor={`reflection-note-${dayEntry.day}`} className="visually-hidden">
                Your reflection
              </label>
              <textarea
                id={`reflection-note-${dayEntry.day}`}
                name="reflectionNote"
                className="handwritten-textarea"
                rows={3}
                placeholder="Jot your thoughts or favorite part of this memory..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="reflection-photo-row">
              <input
                type="file"
                accept="image/*,.heic,.heif"
                id={`reflection-photo-${dayEntry.day}`}
                className="visually-hidden"
                onChange={handleReflectionPhoto}
              />
              <label
                htmlFor={`reflection-photo-${dayEntry.day}`}
                className="secondary-btn compact-btn file-trigger-label"
              >
                <Camera size={14} />
                {photoBusy ? 'Framing...' : reflectionPhoto ? 'Change Photo' : 'Add Today’s Photo'}
              </label>

              {reflectionPhoto && (
                <div className="mini-reflection-thumb">
                  <img src={reflectionPhoto} alt="Today's snapshot" />
                  <button
                    type="button"
                    className="ghost-danger-btn"
                    onClick={() => setReflectionPhoto(undefined)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>

            <button type="submit" className="primary-cta-btn full-width-btn">
              {savedNotice ? (
                <>
                  <Check size={18} /> Saved to Book!
                </>
              ) : (
                <>
                  <Heart size={18} /> Save Reflection
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </ModalDialog>
  );
};
