import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Feather,
  Gift,
  Heart,
  ImagePlus,
  LayoutList,
  Lightbulb,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { DayEntry, GiftPayload, MemoryHorizon, RelationshipRole } from '../types';
import {
  CHAPTERS,
  getRoleNoun,
  HORIZON_META,
  RELATIONSHIP_ROLE_META,
  TWENTY_FOUR_GUIDES,
} from '../data/prompts';
import { encodePhotoToJpeg } from '../utils/imageEncoder';
import { playChime } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

const ERA_QUICK_CHIPS = [
  'This Year',
  'When We Met',
  'Early Dating',
  'Our Wedding',
  'Everyday Magic',
];

interface GiftStudioProps {
  draft: GiftPayload;
  initialDaySlot?: number;
  onChangeDraft: (next: GiftPayload) => void;
  onResetDraft: () => void;
  onProceedToShare: () => void;
  onPreviewBook: () => void;
  muted: boolean;
}

export const GiftStudio: React.FC<GiftStudioProps> = ({
  draft,
  initialDaySlot,
  onChangeDraft,
  onResetDraft,
  onProceedToShare,
  onPreviewBook,
  muted,
}) => {
  const hasNamesSaved =
    draft.senderName.trim().length > 0 && draft.recipientName.trim().length > 0;

  // Start on the first unwritten day by default so returning authors pick up right where they left off!
  const [selectedSlot, setSelectedSlot] = useState<number>(() => {
    if (initialDaySlot && initialDaySlot >= 1 && initialDaySlot <= 25) {
      return initialDaySlot;
    }
    const firstOpen = draft.days.find(
      (d) => d.story.trim().length === 0 && !d.photoJpegDataUrl
    );
    return firstOpen ? firstOpen.day : 1;
  });

  const [editingCoupleInfo, setEditingCoupleInfo] = useState(!hasNamesSaved);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [overviewFilter, setOverviewFilter] = useState<'all' | 'written' | 'open'>('all');
  const [showSparksHelp, setShowSparksHelp] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);

  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [tuckedToast, setTuckedToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const stepperTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDaySlot && initialDaySlot >= 1 && initialDaySlot <= 25) {
      setSelectedSlot(initialDaySlot);
    }
  }, [initialDaySlot]);

  const isDayWritten = (d: DayEntry) =>
    d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl);

  const completedDaysCount = draft.days.filter(isDayWritten).length;
  const finaleWritten =
    draft.day25.dedicationLetter.trim().length > 0 ||
    draft.day25.christmasGiftClueOrPromise.trim().length > 0 ||
    Boolean(draft.day25.photoJpegDataUrl);

  const activeDay: DayEntry | null =
    selectedSlot <= 24 ? draft.days[selectedSlot - 1] : null;
  const activeGuide =
    selectedSlot <= 24 ? TWENTY_FOUR_GUIDES[selectedSlot - 1] : null;
  const activeChapter = activeDay
    ? CHAPTERS.find((c) => c.id === activeDay.chapter)
    : CHAPTERS[3];

  const currentHorizon: MemoryHorizon =
    activeDay?.horizon ?? activeGuide?.defaultHorizon ?? 'our_lifetime';
  const activeHorizonOption = activeGuide
    ? activeGuide.options[currentHorizon]
    : null;

  const jumpToSlot = (slot: number, shouldScroll = true) => {
    const clamped = Math.max(1, Math.min(25, slot));
    setSelectedSlot(clamped);
    setPhotoError(null);
    setShowSparksHelp(false);
    playChime('tap', muted);

    if (shouldScroll && stepperTopRef.current) {
      stepperTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Optional Alt + Left/Right keyboard shortcut for effortless desktop stepping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === 'ArrowLeft' && selectedSlot > 1) {
        e.preventDefault();
        jumpToSlot(selectedSlot - 1);
      } else if (e.key === 'ArrowRight' && selectedSlot < 25) {
        e.preventDefault();
        jumpToSlot(selectedSlot + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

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

  const handleSaveAndAdvance = () => {
    // Auto-fill clean title if user wrote a story without opening Optional Title
    if (
      activeDay &&
      activeHorizonOption &&
      activeDay.story.trim().length > 0 &&
      !activeDay.headline.trim()
    ) {
      updateDay(activeDay.day, { headline: activeHorizonOption.headlineIdea });
    }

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
      setTuckedToast(`December ${selectedSlot} saved ✨`);
      jumpToSlot(selectedSlot + 1, true);
      setTimeout(() => setTuckedToast(null), 2200);
    } else {
      onProceedToShare();
    }
  };

  // Days in the currently active chapter (6 days at a time—calm & focused!)
  const chapterDaysSlice =
    selectedSlot <= 24 && activeChapter
      ? draft.days.slice(activeChapter.dayRange[0] - 1, activeChapter.dayRange[1])
      : [];
  const roleLabel = getRoleNoun(draft.relationshipRole);
  const adaptPromptForRole = (rawPrompt: string): string => {
    const role = draft.relationshipRole ?? 'spouse';
    if (role === 'spouse') return rawPrompt;
    const replacement =
      role === 'partner'
        ? 'partner'
        : role === 'fiance'
          ? 'fiancé(e)'
          : draft.recipientName.trim() || 'loved one';
    return rawPrompt
      .replace(/\bspouse’s\b/gi, `${replacement}’s`)
      .replace(/\bspouse\b/gi, replacement)
      .replace(/\bmarried to your\b/gi, 'with your')
      .replace(/\bbeing married to\b/gi, 'loving')
      .replace(/\bour whole marriage\b/gi, 'our journey together')
      .replace(/\bmarriage\b/gi, 'relationship');
  };

  return (
    <section className="page-container" aria-label="Write 24 Love Notes">
      {/* =======================================================
          COMPACT TOP COUPLE BAR (Collapses once names are saved!)
          ======================================================= */}
      {editingCoupleInfo ? (
        <div className="card-surface studio-hero-card">
          <div className="studio-desk-art-wrap compact-banner-art">
            <img
              src="/assets/writing-desk.png"
              alt="Candlelit writing desk"
              className="studio-desk-art"
            />
            <div className="studio-desk-overlay">
              <span className="eyebrow-pill">
                <Feather size={13} /> Guided Love Journal
              </span>
              <h2 className="section-heading">Who Are These 24 Notes For?</h2>
            </div>
          </div>

          <div className="studio-hero-body">
            {/* Inclusive Relationship Selector */}
            <fieldset className="role-selector-fieldset">
              <legend>Who are you wrapping this gift for?</legend>
              <div className="role-pills-grid">
                {(Object.keys(RELATIONSHIP_ROLE_META) as RelationshipRole[]).map((rKey) => {
                  const meta = RELATIONSHIP_ROLE_META[rKey];
                  const activeRole = draft.relationshipRole ?? 'spouse';
                  return (
                    <React.Fragment key={rKey}>
                      <input
                        type="radio"
                        id={`role-${rKey}`}
                        name="relationshipRole"
                        className="visually-hidden"
                        checked={activeRole === rKey}
                        onChange={() =>
                          onChangeDraft({ ...draft, relationshipRole: rKey })
                        }
                      />
                      <label htmlFor={`role-${rKey}`} className="role-pill-label">
                        {meta.badge}
                      </label>
                    </React.Fragment>
                  );
                })}
              </div>
            </fieldset>

            <div className="couple-meta-grid">
              <div className="field-group">
                <label htmlFor="studio-sender-name">From (Your Name)</label>
                <input
                  id="studio-sender-name"
                  name="senderName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="e.g. Tyler"
                  value={draft.senderName}
                  onChange={(e) => onChangeDraft({ ...draft, senderName: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label htmlFor="studio-recipient-name">For (Your {roleLabel})</label>
                <input
                  id="studio-recipient-name"
                  name="recipientName"
                  type="text"
                  placeholder="Their first name"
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
                  placeholder="e.g. Another Incredible Year"
                  value={draft.relationshipMilestone ?? ''}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, relationshipMilestone: e.target.value })
                  }
                />
              </div>
            </div>

            <button
              type="button"
              className="primary-cta-btn full-width-btn"
              onClick={() => setEditingCoupleInfo(false)}
            >
              Save &amp; Write Day {selectedSlot} →
            </button>
          </div>
        </div>
      ) : (
        <div className="card-surface compact-author-bar">
          <div className="compact-author-top">
            <div className="compact-author-names">
              <div className="mini-couple-bridge">
                <strong>{draft.senderName || 'You'}</strong>
                <span className="mini-heart-connector" aria-hidden="true">
                  <span className="mini-connector-line" />
                  <Heart size={12} fill="currentColor" />
                  <span className="mini-connector-line" />
                </span>
                <strong>{draft.recipientName || `Your ${roleLabel}`}</strong>
              </div>
              <span className="author-progress-pill">
                {completedDaysCount} of 24 Written
              </span>
            </div>

            <div className="compact-author-actions">
              <button
                type="button"
                className="ghost-pill-btn"
                onClick={() => setShowOverviewModal(true)}
              >
                <LayoutList size={14} /> All 24 Days
              </button>
              {completedDaysCount > 0 && (
                <button
                  type="button"
                  className="ghost-pill-btn"
                  onClick={onPreviewBook}
                >
                  Book Preview
                </button>
              )}
              <button
                type="button"
                className="icon-mini-btn"
                onClick={() => setEditingCoupleInfo(true)}
                aria-label="Edit names and book subtitle"
                title="Edit names and book subtitle"
              >
                <Edit3 size={15} />
              </button>
            </div>
          </div>

          <div className="progress-track slim-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{ width: `${Math.round((completedDaysCount / 24) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* =======================================================
          BITE-SIZED CHAPTER + 6-DAY STEPPER (Not 25 boxes at once!)
          ======================================================= */}
      <div ref={stepperTopRef} className="card-surface focused-nav-card">
        <div
          className="chapter-tabs-strip recessed-glass-tray"
          role="tablist"
          aria-label="Chapters"
        >
          {CHAPTERS.map((ch, idx) => {
            const [start, end] = ch.dayRange;
            const isChActive = selectedSlot >= start && selectedSlot <= end;
            const doneCount = draft.days.slice(start - 1, end).filter(isDayWritten).length;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isChActive}
                className={`chapter-pill-tab ${isChActive ? 'active' : ''}`}
                onClick={() => jumpToSlot(start, false)}
              >
                <span>Ch {idx + 1}</span>
                <small>{doneCount}/6</small>
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={selectedSlot === 25}
            className={`chapter-pill-tab finale-pill-tab ${selectedSlot === 25 ? 'active' : ''}`}
            onClick={() => jumpToSlot(25, false)}
          >
            <Gift size={13} />
            <span>Day 25</span>
          </button>
        </div>

        {/* Clean Recessed 6-Day Chapter Tray (Zero line bleed!) */}
        {selectedSlot <= 24 && (
          <div
            className="six-day-ribbon recessed-glass-tray"
            role="tablist"
            aria-label="Days in chapter"
          >
            {chapterDaysSlice.map((d) => {
              const filled = isDayWritten(d);
              const hasPhoto = Boolean(d.photoJpegDataUrl);
              const isCurrent = d.day === selectedSlot;
              return (
                <button
                  key={d.day}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`six-day-pill ${isCurrent ? 'active' : ''} ${
                    filled ? 'filled' : ''
                  }`}
                  onClick={() => jumpToSlot(d.day, false)}
                >
                  <span className="six-day-num">Dec {d.day}</span>
                  <span className="six-day-icons" aria-hidden="true">
                    {filled ? <Check size={12} strokeWidth={3} /> : <span className="open-dot" />}
                    {hasPhoto && <Camera size={11} />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {tuckedToast && (
        <div className="floating-toast" role="status">
          <Sparkles size={15} />
          <span>{tuckedToast}</span>
        </div>
      )}

      {/* =======================================================
          FOCUSED SINGLE-DAY WRITING CARD
          ======================================================= */}
      {selectedSlot <= 24 && activeDay && activeGuide && activeHorizonOption ? (
        <div className="card-surface editor-card">
          {/* Clear Labeled Prev / Current / Next Header */}
          <div className="day-stepper-header">
            <button
              type="button"
              className="stepper-nav-btn"
              disabled={selectedSlot <= 1}
              onClick={() => jumpToSlot(selectedSlot - 1, false)}
            >
              <ChevronLeft size={17} />
              <span>{selectedSlot > 1 ? `Dec ${selectedSlot - 1}` : 'Start'}</span>
            </button>

            <div className="stepper-center-label">
              <span className="stepper-kicker">
                {activeChapter?.roman} • Day {activeDay.day} of 24
              </span>
              <h3 className="editor-day-title">December {activeDay.day}</h3>
            </div>

            <button
              type="button"
              className="stepper-nav-btn"
              onClick={() => jumpToSlot(selectedSlot + 1, false)}
            >
              <span>{selectedSlot < 24 ? `Dec ${selectedSlot + 1}` : 'Day 25'}</span>
              <ChevronRight size={17} />
            </button>
          </div>

          {/* 3-Pill Memory Theme Bar */}
          <fieldset className="horizon-selector-fieldset">
            <legend className="visually-hidden">Memory lens</legend>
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

          {/* Clean Prompt + 1-Tap Starter + Optional Sparks Toggle */}
          <div className="guided-companion-box">
            <p className="prompt-question-text">
              “{adaptPromptForRole(activeDay.prompt)}”
            </p>

            <div className="prompt-helper-toolbar">
              <button
                type="button"
                className="starter-chip-btn inline-starter"
                onClick={() => handleInsertStarter(activeHorizonOption.sentenceStarters[0])}
              >
                <Feather size={13} /> Tap to begin: “
                {activeHorizonOption.sentenceStarters[0].slice(0, 42)}...”
              </button>

              <button
                type="button"
                className="ghost-pill-btn"
                aria-expanded={showSparksHelp}
                onClick={() => setShowSparksHelp((v) => !v)}
              >
                <Lightbulb size={13} /> {showSparksHelp ? 'Hide Ideas' : 'More Ideas'}
              </button>
            </div>

            {showSparksHelp && (
              <div className="inspiration-drawer-body">
                <ul className="compact-sparks-ul">
                  {activeHorizonOption.memorySparks.map((spark, i) => (
                    <li key={i}>{spark}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="starter-chip-btn"
                  onClick={() => handleInsertStarter(activeHorizonOption.sentenceStarters[1])}
                >
                  <Feather size={13} /> + “{activeHorizonOption.sentenceStarters[1]}”
                </button>

                <blockquote className="sweet-example-quote">
                  <strong>Example:</strong> “{activeHorizonOption.sweetExample}”
                </blockquote>
              </div>
            )}
          </div>

          {/* ONE Focused Parchment Note Box! */}
          <div className="field-group">
            <label htmlFor={`day-story-${activeDay.day}`}>
              Your Note to {draft.recipientName.trim() || `Your ${roleLabel}`}
            </label>
            <textarea
              id={`day-story-${activeDay.day}`}
              name="story"
              className="warm-letter-textarea"
              rows={5}
              placeholder={`Write 2–4 sentences from the heart...`}
              value={activeDay.story}
              onChange={(e) => updateDay(activeDay.day, { story: e.target.value })}
            />
          </div>

          {/* Compact Inline Toolbar: Photo + Optional Custom Title/Details */}
          <div className="inline-addons-bar">
            <div>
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

            <button
              type="button"
              className="secondary-btn compact-btn"
              aria-expanded={showExtraFields}
              onClick={() => setShowExtraFields((v) => !v)}
            >
              <SlidersHorizontal size={14} />
              {showExtraFields ? 'Hide Extra Touches' : 'Title & Extra Touches'}
            </button>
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
                  <label htmlFor={`photo-caption-${activeDay.day}`}>Photo Caption</label>
                  <input
                    id={`photo-caption-${activeDay.day}`}
                    name="photoCaption"
                    type="text"
                    placeholder="Optional caption..."
                    value={activeDay.photoCaption ?? ''}
                    onChange={(e) =>
                      updateDay(activeDay.day, { photoCaption: e.target.value })
                    }
                  />
                </div>
              </div>
              <button
                type="button"
                className="ghost-danger-btn"
                onClick={() => updateDay(activeDay.day, { photoJpegDataUrl: undefined })}
              >
                <Trash2 size={14} /> Remove Photo
              </button>
            </div>
          )}

          {showExtraFields && (
            <div className="optional-touches-panel">
              <div className="field-group">
                <label htmlFor={`day-headline-${activeDay.day}`}>
                  Custom Title (Defaults to “{activeHorizonOption.headlineIdea}”)
                </label>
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
                <label htmlFor={`day-date-label-${activeDay.day}`}>Time / Season Tag</label>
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
          )}

          {/* Clear Bottom Back + Save/Next Bar Right Under Your Thumb */}
          <div className="card-bottom-nav-row">
            <button
              type="button"
              className="secondary-btn"
              disabled={selectedSlot <= 1}
              onClick={() => jumpToSlot(selectedSlot - 1, true)}
            >
              <ChevronLeft size={17} />
              {selectedSlot > 1 ? `Day ${selectedSlot - 1}` : 'Day 1'}
            </button>

            <button
              type="button"
              className="primary-cta-btn flex-grow-btn"
              onClick={handleSaveAndAdvance}
            >
              <Heart size={17} fill="currentColor" />
              {selectedSlot < 24
                ? `Save & Go to Day ${selectedSlot + 1} →`
                : 'Save & Go to Day 25 →'}
            </button>
          </div>
        </div>
      ) : (
        /* Day 25 Christmas Morning Finale Card */
        <div className="card-surface editor-card finale-editor">
          <div className="day-stepper-header">
            <button
              type="button"
              className="stepper-nav-btn"
              onClick={() => jumpToSlot(24, false)}
            >
              <ChevronLeft size={17} />
              <span>Dec 24</span>
            </button>

            <div className="stepper-center-label">
              <span className="stepper-kicker">Grand Finale</span>
              <h3 className="editor-day-title">December 25th Gift</h3>
            </div>

            <button
              type="button"
              className="stepper-nav-btn"
              onClick={onProceedToShare}
            >
              <span>Share</span>
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="editor-fields">
            <div className="field-group">
              <label htmlFor="day25-headline">Christmas Morning Greeting</label>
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
              <label htmlFor="day25-letter">Closing Book Dedication</label>
              <textarea
                id="day25-letter"
                name="day25Letter"
                className="warm-letter-textarea"
                rows={4}
                placeholder="Write a closing Christmas blessing for the final page of your book..."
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
              <label htmlFor="day25-clue">25th Gift Clue or Date Promise (Optional)</label>
              <textarea
                id="day25-clue"
                name="day25Clue"
                rows={2}
                placeholder="e.g. Look inside your velvet stocking for our January getaway!"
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

            <div className="inline-addons-bar">
              <div>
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
                  {draft.day25.photoJpegDataUrl ? 'Change Photo' : 'Add Finale Photo'}
                </label>
              </div>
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
                  <Trash2 size={14} /> Remove Photo
                </button>
              </div>
            )}

            <div className="card-bottom-nav-row">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => jumpToSlot(24, true)}
              >
                <ChevronLeft size={17} /> Day 24
              </button>
              <button
                type="button"
                className="primary-cta-btn flex-grow-btn"
                onClick={onProceedToShare}
              >
                <Send size={17} /> Ready to Seal &amp; Send →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Action Bar */}
      <div className="studio-subtle-actions">
        <button
          type="button"
          className="secondary-btn compact-btn"
          onClick={() => setShowOverviewModal(true)}
        >
          <LayoutList size={15} /> View All 24 Days ({completedDaysCount}/24)
        </button>

        <button type="button" className="secondary-btn compact-btn" onClick={onProceedToShare}>
          <Send size={15} /> Seal &amp; Share Envelope
        </button>

        {!confirmReset ? (
          <button
            type="button"
            className="ghost-danger-btn"
            onClick={() => setConfirmReset(true)}
          >
            Reset Draft
          </button>
        ) : (
          <div className="inline-confirm-box" role="group" aria-label="Confirm reset">
            <span>Clear all notes?</span>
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

      {/* =======================================================
          ALL 24 DAYS VISIBILITY & PROGRESS OVERVIEW MODAL
          ======================================================= */}
      <ModalDialog
        isOpen={showOverviewModal}
        onClose={() => setShowOverviewModal(false)}
        title="Your 24-Day Gift Overview"
        subtitle={`${completedDaysCount} of 24 notes written for ${
          draft.recipientName || 'your spouse'
        }`}
        maxWidth="620px"
      >
        <div className="overview-modal-content">
          <div className="overview-filter-pills">
            <button
              type="button"
              className={`mini-chip-btn ${overviewFilter === 'all' ? 'active' : ''}`}
              onClick={() => setOverviewFilter('all')}
            >
              All Days (25)
            </button>
            <button
              type="button"
              className={`mini-chip-btn ${overviewFilter === 'written' ? 'active' : ''}`}
              onClick={() => setOverviewFilter('written')}
            >
              Written ({completedDaysCount + (finaleWritten ? 1 : 0)})
            </button>
            <button
              type="button"
              className={`mini-chip-btn ${overviewFilter === 'open' ? 'active' : ''}`}
              onClick={() => setOverviewFilter('open')}
            >
              Still Open ({24 - completedDaysCount + (finaleWritten ? 0 : 1)})
            </button>
          </div>

          {CHAPTERS.map((ch) => {
            const [start, end] = ch.dayRange;
            const chDays = draft.days.slice(start - 1, end).filter((d) => {
              if (overviewFilter === 'written') return isDayWritten(d);
              if (overviewFilter === 'open') return !isDayWritten(d);
              return true;
            });
            if (chDays.length === 0) return null;

            return (
              <div key={ch.id} className="overview-chapter-group">
                <div className="overview-chapter-head">
                  <strong>
                    {ch.roman}: {ch.title}
                  </strong>
                  <span>Days {start}–{end}</span>
                </div>

                <div className="overview-rows-list">
                  {chDays.map((d) => {
                    const written = isDayWritten(d);
                    const dayHorizon = d.horizon ?? TWENTY_FOUR_GUIDES[d.day - 1].defaultHorizon;
                    const guideOpt = TWENTY_FOUR_GUIDES[d.day - 1].options[dayHorizon];
                    const previewLine = d.story.trim()
                      ? d.story.trim().slice(0, 72) + (d.story.trim().length > 72 ? '…' : '')
                      : d.prompt;

                    return (
                      <button
                        key={d.day}
                        type="button"
                        className={`overview-day-row ${written ? 'written' : 'empty'} ${
                          selectedSlot === d.day ? 'current' : ''
                        }`}
                        onClick={() => {
                          setShowOverviewModal(false);
                          jumpToSlot(d.day, true);
                        }}
                      >
                        <span className={`overview-status-dot ${written ? 'done' : ''}`}>
                          {written ? <Check size={13} strokeWidth={3} /> : d.day}
                        </span>
                        <div className="overview-row-main">
                          <div className="overview-row-title">
                            <strong>
                              Dec {d.day}:{' '}
                              {d.headline.trim() ||
                                (written ? guideOpt.headlineIdea : 'Waiting for your note')}
                            </strong>
                            <span className="overview-row-badges">
                              <small>{HORIZON_META[dayHorizon].badge}</small>
                              {d.photoJpegDataUrl && <Camera size={13} />}
                            </span>
                          </div>
                          <p>{previewLine}</p>
                        </div>
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {(overviewFilter === 'all' ||
            (overviewFilter === 'written' && finaleWritten) ||
            (overviewFilter === 'open' && !finaleWritten)) && (
            <div className="overview-chapter-group">
              <div className="overview-chapter-head">
                <strong>December 25th Finale</strong>
                <span>Christmas Morning</span>
              </div>
              <button
                type="button"
                className={`overview-day-row ${finaleWritten ? 'written' : 'empty'}`}
                onClick={() => {
                  setShowOverviewModal(false);
                  jumpToSlot(25, true);
                }}
              >
                <span className={`overview-status-dot ${finaleWritten ? 'done' : ''}`}>
                  {finaleWritten ? <Check size={13} strokeWidth={3} /> : <Gift size={13} />}
                </span>
                <div className="overview-row-main">
                  <strong>{draft.day25.headline || 'Christmas Morning Gift'}</strong>
                  <p>
                    {draft.day25.dedicationLetter.trim() ||
                      'Add your closing dedication & gift surprise'}
                  </p>
                </div>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </ModalDialog>
    </section>
  );
};
