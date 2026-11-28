import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Feather,
  Gift,
  Heart,
  ImagePlus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { DayEntry, GiftPayload, MemoryHorizon } from '../types';
import { CHAPTERS, HORIZON_META, TWENTY_FOUR_GUIDES } from '../data/prompts';
import { encodePhotoToJpeg } from '../utils/imageEncoder';
import { playChime } from '../utils/sound';

const ERA_QUICK_CHIPS = [
  'This Year',
  'When We Met',
  'Early Dating',
  'Our Wedding',
  'Everyday Magic',
];

interface GiftStudioProps {
  draft: GiftPayload;
  onChangeDraft: (next: GiftPayload) => void;
  onResetDraft: () => void;
  onProceedToShare: () => void;
  muted: boolean;
}

export const GiftStudio: React.FC<GiftStudioProps> = ({
  draft,
  onChangeDraft,
  onResetDraft,
  onProceedToShare,
  muted,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [tuckedToast, setTuckedToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedDaysCount = draft.days.filter(
    (d) => d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)
  ).length;
  const thisYearCount = draft.days.filter(
    (d) => (d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)) && d.horizon === 'this_year'
  ).length;
  const lifetimeCount = completedDaysCount - thisYearCount;

  const activeDay: DayEntry | null =
    selectedSlot <= 24 ? draft.days[selectedSlot - 1] : null;
  const activeGuide =
    selectedSlot <= 24 ? TWENTY_FOUR_GUIDES[selectedSlot - 1] : null;
  const activeChapter = activeDay
    ? CHAPTERS.find((c) => c.id === activeDay.chapter)
    : null;
  const currentHorizon: MemoryHorizon =
    activeDay?.horizon ?? activeGuide?.defaultHorizon ?? 'our_lifetime';
  const activeHorizonOption = activeGuide
    ? activeGuide.options[currentHorizon]
    : null;

  const updateDay = (dayNum: number, patch: Partial<DayEntry>) => {
    const idx = dayNum - 1;
    const updatedDays = draft.days.with(idx, {
      ...draft.days[idx],
      ...patch,
    });
    onChangeDraft({ ...draft, days: updatedDays });
  };

  const handleSelectHorizon = (horizon: MemoryHorizon) => {
    if (!activeDay || !activeGuide) return;
    const nextOption = activeGuide.options[horizon];
    updateDay(activeDay.day, {
      horizon,
      prompt: nextOption.prompt,
      headline: activeDay.headline.trim() ? activeDay.headline : '',
    });
    playChime('tap', muted);
  };

  const handleInsertStarter = (starter: string) => {
    if (!activeDay || !activeHorizonOption) return;
    const nextHeadline = activeDay.headline.trim() || activeHorizonOption.headlineIdea;
    const existing = activeDay.story.trim();
    const nextStory = existing ? `${existing}\n\n${starter} ` : `${starter} `;
    updateDay(activeDay.day, {
      headline: nextHeadline,
      story: nextStory,
    });
    playChime('tap', muted);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoBusy(true);
    setPhotoError(null);

    try {
      const encoded = await encodePhotoToJpeg(file);
      if (selectedSlot === 25) {
        onChangeDraft({
          ...draft,
          day25: {
            ...draft.day25,
            photoJpegDataUrl: encoded.jpegDataUrl,
          },
        });
      } else {
        updateDay(selectedSlot, { photoJpegDataUrl: encoded.jpegDataUrl });
      }
      playChime('save', muted);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Could not load that photo.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleTuckAndAdvance = () => {
    playChime('save', muted);
    if (selectedSlot % 6 === 0 || selectedSlot === 24) {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#fbbf24', '#e11d48', '#fffbeb'],
      });
    }

    if (selectedSlot < 25) {
      setTuckedToast(`Dec ${selectedSlot} tucked inside ✨`);
      setSelectedSlot((s) => s + 1);
      setTimeout(() => setTuckedToast(null), 2400);
    } else {
      onProceedToShare();
    }
  };

  return (
    <section className="page-container" aria-label="Write 24 Love Letters">
      {/* Compact Illustrated Writing Desk Header */}
      <div className="card-surface studio-hero-card">
        <div className="studio-desk-art-wrap compact-banner-art">
          <img
            src="/assets/writing-desk.png"
            alt="Candlelit writing desk with stationery and winter snow"
            className="studio-desk-art"
          />
          <div className="studio-desk-overlay">
            <span className="eyebrow-pill">
              <Feather size={14} /> {completedDaysCount} of 24 Wrapped
            </span>
            <h2 className="section-heading">Write Your 24 Love Notes</h2>
          </div>
        </div>

        <div className="studio-hero-body">
          <div className="warm-progress-box">
            <div className="warm-progress-labels">
              <strong>
                <Heart size={14} fill="currentColor" /> {completedDaysCount}/24 Ready
              </strong>
              <span>
                {thisYearCount} This Year • {lifetimeCount} Lifetime
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ width: `${Math.round((completedDaysCount / 24) * 100)}%` }}
              />
            </div>
          </div>

          <div className="couple-meta-grid">
            <div className="field-group">
              <label htmlFor="studio-sender-name">From</label>
              <input
                id="studio-sender-name"
                name="senderName"
                type="text"
                autoComplete="given-name"
                placeholder="Your name"
                value={draft.senderName}
                onChange={(e) => onChangeDraft({ ...draft, senderName: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="studio-recipient-name">For</label>
              <input
                id="studio-recipient-name"
                name="recipientName"
                type="text"
                placeholder="Spouse’s name"
                value={draft.recipientName}
                onChange={(e) => onChangeDraft({ ...draft, recipientName: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="studio-milestone">Book Subtitle (Optional)</label>
              <input
                id="studio-milestone"
                name="relationshipMilestone"
                type="text"
                placeholder="e.g. Our 2026 & Forever"
                value={draft.relationshipMilestone ?? ''}
                onChange={(e) =>
                  onChangeDraft({ ...draft, relationshipMilestone: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Cards + 24-Day Selector */}
      <div className="card-surface day-picker-panel">
        <div className="chapter-mini-cards">
          {CHAPTERS.map((ch) => {
            const [start, end] = ch.dayRange;
            const inChapter = selectedSlot >= start && selectedSlot <= end;
            const doneInCh = draft.days
              .slice(start - 1, end)
              .filter((d) => d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)).length;
            return (
              <button
                key={ch.id}
                type="button"
                className={`chapter-mini-btn ${inChapter ? 'active' : ''}`}
                onClick={() => {
                  setSelectedSlot(start);
                  playChime('tap', muted);
                }}
              >
                <img src={ch.illustration} alt="" className="chapter-mini-thumb" />
                <div>
                  <span className="chapter-mini-roman">{ch.roman}</span>
                  <strong>{ch.title}</strong>
                  <small>{doneInCh}/6 wrapped</small>
                </div>
              </button>
            );
          })}
        </div>

        <div className="day-slot-grid" role="tablist" aria-label="December Days">
          {draft.days.map((d) => {
            const isFilled = d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl);
            const hasPhoto = Boolean(d.photoJpegDataUrl);
            const isActive = selectedSlot === d.day;
            return (
              <button
                key={d.day}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`day-slot-chip ${isActive ? 'active' : ''} ${
                  isFilled ? 'filled' : ''
                }`}
                onClick={() => {
                  setSelectedSlot(d.day);
                  setPhotoError(null);
                  playChime('tap', muted);
                }}
              >
                <span className="slot-num">{d.day}</span>
                <span className="slot-badges" aria-hidden="true">
                  {isFilled && <Heart size={10} fill="currentColor" />}
                  {hasPhoto && <Camera size={10} />}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={selectedSlot === 25}
            className={`day-slot-chip finale-chip ${selectedSlot === 25 ? 'active' : ''} ${
              draft.day25.dedicationLetter.trim().length > 0 ? 'filled' : ''
            }`}
            onClick={() => {
              setSelectedSlot(25);
              setPhotoError(null);
              playChime('tap', muted);
            }}
          >
            <Gift size={14} />
            <span className="slot-num">25</span>
          </button>
        </div>
      </div>

      {tuckedToast && (
        <div className="floating-toast" role="status">
          <Sparkles size={16} />
          <span>{tuckedToast}</span>
        </div>
      )}

      {/* Streamlined Day Editor (Days 1–24) */}
      {selectedSlot <= 24 && activeDay && activeGuide && activeHorizonOption ? (
        <div className="card-surface editor-card">
          <div className="editor-card-top">
            <div>
              <span
                className="chapter-tag"
                style={{ borderColor: activeChapter?.accentColor }}
              >
                {activeChapter?.roman}
              </span>
              <h3 className="editor-day-title">December {activeDay.day}</h3>
            </div>

            <div className="day-step-arrows">
              <button
                type="button"
                className="secondary-btn compact-btn"
                disabled={selectedSlot <= 1}
                onClick={() => setSelectedSlot((s) => Math.max(1, s - 1))}
                aria-label="Previous day"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="secondary-btn compact-btn"
                onClick={() => setSelectedSlot((s) => Math.min(25, s + 1))}
                aria-label="Next day"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Sleek 3-Pill Memory Lens Selector */}
          <fieldset className="horizon-selector-fieldset">
            <legend className="visually-hidden">Memory theme</legend>
            <div className="horizon-pills-bar">
              {(['this_year', 'our_lifetime', 'appreciation'] as MemoryHorizon[]).map((hKey) => {
                const meta = HORIZON_META[hKey];
                return (
                  <React.Fragment key={hKey}>
                    <input
                      type="radio"
                      id={`horizon-${activeDay.day}-${hKey}`}
                      name={`horizon-${activeDay.day}`}
                      className="visually-hidden"
                      checked={currentHorizon === hKey}
                      onChange={() => handleSelectHorizon(hKey)}
                    />
                    <label
                      htmlFor={`horizon-${activeDay.day}-${hKey}`}
                      className="horizon-pill-tab"
                    >
                      {meta.badge}
                    </label>
                  </React.Fragment>
                );
              })}
            </div>
          </fieldset>

          {/* Clean Prompt + Collapsible Hand-Holding Sparks Drawer */}
          <div className="guided-companion-box">
            <p className="prompt-question-text">“{activeDay.prompt}”</p>

            <details className="inspiration-drawer">
              <summary>
                <Sparkles size={14} /> Need inspiration? Tap for starters &amp; example
              </summary>
              <div className="inspiration-drawer-body">
                <ul className="compact-sparks-ul">
                  {activeHorizonOption.memorySparks.map((spark, i) => (
                    <li key={i}>{spark}</li>
                  ))}
                </ul>

                <div className="starter-chips-row">
                  {activeHorizonOption.sentenceStarters.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="starter-chip-btn"
                      onClick={() => handleInsertStarter(starter)}
                    >
                      <Feather size={13} /> + “{starter}”
                    </button>
                  ))}
                </div>

                <blockquote className="sweet-example-quote">
                  <strong>Example:</strong> “{activeHorizonOption.sweetExample}”
                </blockquote>
              </div>
            </details>
          </div>

          {/* Immediately Accessible Writing Fields */}
          <div className="stationery-editor-panel">
            <div className="field-group">
              <label htmlFor={`day-headline-${activeDay.day}`}>Title</label>
              <input
                id={`day-headline-${activeDay.day}`}
                name="headline"
                type="text"
                placeholder={activeHorizonOption.headlineIdea}
                value={activeDay.headline}
                onChange={(e) => updateDay(activeDay.day, { headline: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label htmlFor={`day-story-${activeDay.day}`}>
                Your Note for {draft.recipientName.trim() || 'Your Spouse'}
              </label>
              <textarea
                id={`day-story-${activeDay.day}`}
                name="story"
                className="warm-letter-textarea"
                rows={5}
                placeholder={`${activeHorizonOption.sentenceStarters[0]} `}
                value={activeDay.story}
                onChange={(e) => updateDay(activeDay.day, { story: e.target.value })}
              />
            </div>

            {/* Clean Photo Row */}
            <div className="photo-uploader-panel">
              <div className="photo-uploader-head">
                <span className="photo-panel-title">
                  <Camera size={16} /> Memory Photo (Optional)
                </span>
                <input
                  type="file"
                  accept="image/*,.heic,.heif"
                  className="visually-hidden"
                  id={`photo-input-${activeDay.day}`}
                  onChange={handlePhotoUpload}
                />
                <label
                  htmlFor={`photo-input-${activeDay.day}`}
                  className="secondary-btn compact-btn file-trigger-label"
                >
                  <ImagePlus size={15} />
                  {photoBusy
                    ? 'Framing...'
                    : activeDay.photoJpegDataUrl
                      ? 'Change Photo'
                      : 'Add Photo'}
                </label>
              </div>

              {photoError && (
                <p className="status-banner error" role="alert">
                  {photoError}
                </p>
              )}

              {activeDay.photoJpegDataUrl && (
                <div className="polaroid-preview-wrap">
                  <div className="polaroid-card">
                    <img
                      src={activeDay.photoJpegDataUrl}
                      alt={activeDay.photoCaption || `December ${activeDay.day} memory`}
                    />
                    <div className="field-group polaroid-caption-field">
                      <label htmlFor={`photo-caption-${activeDay.day}`}>Caption</label>
                      <input
                        id={`photo-caption-${activeDay.day}`}
                        name="photoCaption"
                        type="text"
                        placeholder="Sweet caption..."
                        value={activeDay.photoCaption ?? ''}
                        onChange={(e) =>
                          updateDay(activeDay.day, { photoCaption: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="polaroid-actions-row">
                    <span className="framed-ready-badge">
                      <Check size={14} /> Framed inside note
                    </span>
                    <button
                      type="button"
                      className="ghost-danger-btn"
                      onClick={() => updateDay(activeDay.day, { photoJpegDataUrl: undefined })}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Extras Drawer */}
            <details className="optional-touches-drawer">
              <summary>Optional touches (time tag, envelope teaser, evening idea)</summary>
              <div className="optional-touches-body">
                <div className="field-group">
                  <label htmlFor={`day-date-label-${activeDay.day}`}>When Was This?</label>
                  <input
                    id={`day-date-label-${activeDay.day}`}
                    name="memoryDateLabel"
                    type="text"
                    placeholder="e.g. Summer 2026"
                    value={activeDay.memoryDateLabel ?? ''}
                    onChange={(e) =>
                      updateDay(activeDay.day, { memoryDateLabel: e.target.value })
                    }
                  />
                  <div className="era-quick-chips">
                    {ERA_QUICK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="tiny-era-chip"
                        onClick={() => updateDay(activeDay.day, { memoryDateLabel: chip })}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor={`envelope-whisper-${activeDay.day}`}>
                    Teaser on Sealed Envelope
                  </label>
                  <input
                    id={`envelope-whisper-${activeDay.day}`}
                    name="envelopeWhisper"
                    type="text"
                    value={activeDay.envelopeWhisper ?? ''}
                    onChange={(e) =>
                      updateDay(activeDay.day, { envelopeWhisper: e.target.value })
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor={`micro-date-${activeDay.day}`}>Evening Idea Together</label>
                  <input
                    id={`micro-date-${activeDay.day}`}
                    name="dateNightMicroIdea"
                    type="text"
                    value={activeDay.dateNightMicroIdea ?? ''}
                    onChange={(e) =>
                      updateDay(activeDay.day, { dateNightMicroIdea: e.target.value })
                    }
                  />
                </div>
              </div>
            </details>

            <button
              type="button"
              className="primary-cta-btn full-width-btn"
              onClick={handleTuckAndAdvance}
            >
              <Heart size={18} fill="currentColor" />
              {selectedSlot < 24
                ? `Save Dec ${activeDay.day} & Next →`
                : 'Save Dec 24 & Write Day 25 →'}
            </button>
          </div>
        </div>
      ) : (
        /* Day 25 Christmas Finale Editor */
        <div className="card-surface editor-card finale-editor">
          <div className="editor-card-top">
            <div>
              <span className="chapter-tag gold-tag">December 25th</span>
              <h3 className="editor-day-title">Christmas Morning Finale</h3>
            </div>
            <button
              type="button"
              className="secondary-btn compact-btn"
              onClick={() => setSelectedSlot(24)}
            >
              <ChevronLeft size={16} /> Day 24
            </button>
          </div>

          <div className="editor-fields">
            <div className="field-group">
              <label htmlFor="day25-headline">Greeting</label>
              <input
                id="day25-headline"
                name="day25Headline"
                type="text"
                value={draft.day25.headline}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    day25: { ...draft.day25, headline: e.target.value },
                  })
                }
              />
            </div>

            <div className="field-group">
              <label htmlFor="day25-letter">Closing Love Letter</label>
              <textarea
                id="day25-letter"
                name="day25Letter"
                className="warm-letter-textarea"
                rows={4}
                placeholder="Write a closing Christmas blessing that also finishes your printed book..."
                value={draft.day25.dedicationLetter}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    day25: { ...draft.day25, dedicationLetter: e.target.value },
                  })
                }
              />
            </div>

            <div className="field-group">
              <label htmlFor="day25-clue">25th Gift Clue or Date Promise</label>
              <textarea
                id="day25-clue"
                name="day25Clue"
                rows={2}
                placeholder="e.g. Check your stocking for our January getaway!"
                value={draft.day25.christmasGiftClueOrPromise}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    day25: {
                      ...draft.day25,
                      christmasGiftClueOrPromise: e.target.value,
                    },
                  })
                }
              />
            </div>

            <div className="photo-uploader-panel">
              <div className="photo-uploader-head">
                <span className="photo-panel-title">
                  <Camera size={16} /> Finale Photo
                </span>
                <input
                  type="file"
                  accept="image/*,.heic,.heif"
                  className="visually-hidden"
                  id="photo-input-day25"
                  onChange={handlePhotoUpload}
                />
                <label
                  htmlFor="photo-input-day25"
                  className="secondary-btn compact-btn file-trigger-label"
                >
                  <ImagePlus size={15} />
                  {draft.day25.photoJpegDataUrl ? 'Change Photo' : 'Add Photo'}
                </label>
              </div>
              {draft.day25.photoJpegDataUrl && (
                <div className="polaroid-preview-wrap">
                  <div className="polaroid-card">
                    <img src={draft.day25.photoJpegDataUrl} alt="Christmas Finale" />
                  </div>
                  <button
                    type="button"
                    className="ghost-danger-btn"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        day25: { ...draft.day25, photoJpegDataUrl: undefined },
                      })
                    }
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-cta-btn full-width-btn"
              onClick={onProceedToShare}
            >
              <Send size={18} /> Seal &amp; Send Gift Envelope
            </button>
          </div>
        </div>
      )}

      {/* Compact Footer */}
      <div className="studio-footer-bar card-surface">
        <div className="studio-footer-actions">
          <button type="button" className="secondary-btn" onClick={onProceedToShare}>
            <Send size={16} /> Seal &amp; Send Envelope
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className="ghost-danger-btn"
              onClick={() => setConfirmReset(true)}
            >
              Clear All
            </button>
          ) : (
            <div className="inline-confirm-box" role="group" aria-label="Confirm clear">
              <span>Start fresh?</span>
              <button
                type="button"
                className="secondary-btn compact-btn"
                onClick={() => setConfirmReset(false)}
              >
                Keep
              </button>
              <button
                type="button"
                className="danger-btn compact-btn"
                onClick={() => {
                  setConfirmReset(false);
                  onResetDraft();
                }}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
