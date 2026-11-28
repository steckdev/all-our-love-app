import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  BookOpen,
  CalendarHeart,
  Check,
  Copy,
  Feather,
  Gift,
  Heart,
  Lock,
  MailOpen,
  PenLine,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import type {
  DayEntry,
  GiftPayload,
  RecipientReflection,
  UnlockedGiftRecord,
} from '../types';
import { CHAPTERS, getRoleNoun, HORIZON_META } from '../data/prompts';
import type { CalendarEvaluation, CherishedSummary } from '../utils/deviceLock';
import { playChime } from '../utils/sound';
import { DayUnwrapModal, MOOD_META } from './DayUnwrapModal';
import { Day25Modal } from './Day25Modal';

interface AdventJourneyProps {
  studioDraft: GiftPayload;
  unlockedRecord: UnlockedGiftRecord | null;
  calendarEval: CalendarEvaluation;
  summary: CherishedSummary | null;
  onSaveReflection: (reflection: RecipientReflection) => Promise<void>;
  onGoToStudio: () => void;
  onGoToSendExchange: () => void;
  onGoToReceiveExchange: () => void;
  onGoToBook: () => void;
  muted: boolean;
}

// Deterministic stage coordinates so the curved SVG connection ribbon passes cleanly through every ornament center!
const STAGE_WIDTH = 336;
const NODE_STEP_Y = 104;
const STAGE_TOP_PAD = 54;
const NODE_X_OFFSETS = [0, -34, 24, -28, 30, -14];

function buildSmoothCurve(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const AdventJourney: React.FC<AdventJourneyProps> = ({
  studioDraft,
  unlockedRecord,
  calendarEval,
  summary,
  onSaveReflection,
  onGoToStudio,
  onGoToSendExchange,
  onGoToReceiveExchange,
  onGoToBook,
  muted,
}) => {
  const [activeDayModal, setActiveDayModal] = useState<DayEntry | null>(null);
  const [isDay25Open, setIsDay25Open] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  const studioWrittenCount = studioDraft.days.filter(
    (d) => d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)
  ).length;

  const isPreDecember =
    calendarEval.seasonWindow === 'early-prep' ||
    calendarEval.seasonWindow === 'wrapping-season';

  const handleInvitePartner = async () => {
    const appUrl = window.location.origin;
    const message = `Let’s wrap 24 Days of Christmas love notes for each other before Dec 1st! ❤️ ${appUrl}`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'All Our Love — 24 Days of Us',
          text: message,
          url: appUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(message);
    setInviteCopied(true);
    playChime('save', muted);
    setTimeout(() => setInviteCopied(false), 2600);
  };

  // =========================================================================
  // PRE-DECEMBER WRAPPING & PARTNER SETUP SEASON (Or No Gift Opened Yet)
  // =========================================================================
  if (!unlockedRecord || !summary || isPreDecember) {
    const roleLabel = getRoleNoun(studioDraft.relationshipRole);
    const senderLabel = studioDraft.senderName.trim() || 'You';
    const recipientLabel = studioDraft.recipientName.trim() || `Your ${roleLabel}`;

    return (
      <section className="page-container" aria-label="Prepare Your 24 Days of Love">
        <div className="hero-welcome-card card-surface">
          <div className="hero-artwork-frame">
            <img
              src="/assets/hero-hearth.png"
              alt="Cozy Christmas hearth with cocoa mugs and ribbon-tied love letters"
              className="hero-artwork-img"
            />
            <div className="hero-artwork-overlay">
              <span className="eyebrow-pill">
                <Heart size={14} fill="currentColor" />{' '}
                {isPreDecember
                  ? `${calendarEval.daysUntilDec1} ${
                      calendarEval.daysUntilDec1 === 1 ? 'Day' : 'Days'
                    } Until Dec 1st`
                  : 'Holiday Keepsake Tradition'}
              </span>
              <h2 className="hero-display-title">
                {isPreDecember ? 'Wrap 24 Days of Love' : 'A Christmas Story for Two'}
              </h2>
            </div>
          </div>

          <div className="hero-welcome-body">
            {/* Visual Heart-Thread Pill */}
            <div className="couple-connection-pill" aria-label="Connected gift journey">
              <span className="couple-endpoint">{senderLabel}</span>
              <span className="couple-thread-line" aria-hidden="true">
                <span className="thread-glow-bar" />
                <span className="thread-heart-orb">
                  <Heart size={13} fill="currentColor" />
                </span>
                <span className="thread-glow-bar" />
              </span>
              <span className="couple-endpoint">{recipientLabel}</span>
            </div>

            {unlockedRecord && isPreDecember && (
              <div className="tucked-under-tree-card">
                <img src="/assets/wax-seal-crest.png" alt="" className="wax-seal-thumb" />
                <div>
                  <span className="label-caps">Ready Under Your Tree</span>
                  <h3>
                    From {unlockedRecord.payload.senderName} to{' '}
                    {unlockedRecord.payload.recipientName}
                  </h3>
                  <p>
                    Day 1 unlocks automatically on <strong>December 1st</strong>.
                  </p>
                </div>
              </div>
            )}

            <p className="lead-copy">
              Wrap 24 favorite memories before Dec 1st, share with a{' '}
              <strong>Secret Word</strong>, and print a{' '}
              <strong>Keepsake Book</strong> on Christmas Eve.
            </p>

            {/* Clean Unified Stepper Rail (No lines bleeding behind glass cards!) */}
            <div className="clean-stepper-panel">
              <div className="clean-step-item">
                <div className="step-rail-col" aria-hidden="true">
                  <span className="step-badge">1</span>
                  <span className="step-rail-segment" />
                </div>
                <div className="clean-step-main">
                  <div className="prep-row-copy">
                    <strong>Write Your 24 Notes</strong>
                    <span>
                      {studioWrittenCount > 0
                        ? `${studioWrittenCount} of 24 wrapped`
                        : 'Spouse, partner, or loved one'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="primary-cta-btn compact-cta"
                    onClick={onGoToStudio}
                  >
                    <Feather size={16} />
                    {studioWrittenCount > 0 ? `Write (${studioWrittenCount}/24)` : 'Start'}
                  </button>
                </div>
              </div>

              <div className="clean-step-item">
                <div className="step-rail-col" aria-hidden="true">
                  <span className="step-badge">2</span>
                  <span className="step-rail-segment" />
                </div>
                <div className="clean-step-main">
                  <div className="prep-row-copy">
                    <strong>Invite Your {roleLabel}</strong>
                    <span>Wrap 24 days for each other</span>
                  </div>
                  <button
                    type="button"
                    className="secondary-btn compact-cta"
                    onClick={handleInvitePartner}
                  >
                    {inviteCopied ? (
                      <>
                        <Check size={16} /> Copied!
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} /> Invite
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="clean-step-item">
                <div className="step-rail-col" aria-hidden="true">
                  <span className="step-badge">3</span>
                </div>
                <div className="clean-step-main last-step-main">
                  <div className="prep-row-copy">
                    <strong>Exchange Gift Envelopes</strong>
                    <span>Send yours or open theirs</span>
                  </div>
                  <div className="prep-dual-btns">
                    <button
                      type="button"
                      className="secondary-btn compact-cta"
                      onClick={onGoToReceiveExchange}
                    >
                      <MailOpen size={16} /> Open Gift
                    </button>
                    {studioWrittenCount > 0 && (
                      <button
                        type="button"
                        className="secondary-btn compact-cta"
                        onClick={onGoToSendExchange}
                      >
                        <Copy size={15} /> Send Mine
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // DECEMBER 1 – DECEMBER 25+ CONNECTED UNWRAPPING JOURNEY
  // =========================================================================
  const { payload, reflections } = unlockedRecord;
  const targetYear = payload.year;

  const handleTapDayNode = (day: DayEntry) => {
    if (calendarEval.clockRollbackDetected && payload.strictDecemberLock) {
      setLockedToast('Enable Automatic Date & Time in Settings to unlock today’s note.');
      return;
    }

    if (day.day <= calendarEval.maxUnlockedDay) {
      setLockedToast(null);
      setActiveDayModal(day);
      playChime('tap', muted);
    } else {
      playChime('tap', muted);
      setLockedToast(`Opens December ${day.day}`);
      setTimeout(() => setLockedToast(null), 2600);
    }
  };

  return (
    <section className="page-container" aria-label="24 Days of Christmas Love Path">
      {/* Crisp Frosted-Glass Summary Header with Couple Heart Thread */}
      <div className="cherished-header-card card-surface">
        <div className="cherished-couple-top">
          <span className="couple-gift-pill">{calendarEval.friendlyDateLabel}</span>
          <div className="couple-connection-pill">
            <span className="couple-endpoint">{payload.senderName}</span>
            <span className="couple-thread-line" aria-hidden="true">
              <span className="thread-glow-bar" />
              <span className="thread-heart-orb">
                <Heart size={13} fill="currentColor" />
              </span>
              <span className="thread-glow-bar" />
            </span>
            <span className="couple-endpoint">{payload.recipientName}</span>
          </div>
        </div>

        <div className="cherished-pillars-grid">
          <div className="cherished-pillar">
            <Gift size={18} />
            <div>
              <strong>{summary.totalUnwrapped} / 24</strong>
              <span>Opened</span>
            </div>
          </div>
          <div className="cherished-pillar">
            <CalendarHeart size={18} />
            <div>
              <strong>
                {summary.thisYearUnwrapped} Year • {summary.lifetimeUnwrapped} Life
              </strong>
              <span>Memories</span>
            </div>
          </div>
          <div className="cherished-pillar">
            <PenLine size={18} />
            <div>
              <strong>{summary.reflectionsWritten}</strong>
              <span>Reflections</span>
            </div>
          </div>
        </div>

        {calendarEval.clockRollbackDetected && (
          <div className="status-banner error" role="alert">
            <AlertTriangle size={16} /> Check Automatic Date &amp; Time in phone settings.
          </div>
        )}
      </div>

      {lockedToast && (
        <div className="floating-toast" role="status">
          <Lock size={15} />
          <span>{lockedToast}</span>
        </div>
      )}

      {/* Connected Winding 24-Day Evergreen & Golden-Thread Trail */}
      <div className="advent-trail-wrapper">
        {CHAPTERS.map((chapter, chapterIdx) => {
          const chapterDays = payload.days.filter((d) => d.chapter === chapter.id);
          const stageHeight = STAGE_TOP_PAD * 2 + (chapterDays.length - 1) * NODE_STEP_Y;
          const baseCenterX = 112;

          const nodeCoords = chapterDays.map((_, idx) => ({
            x: baseCenterX + NODE_X_OFFSETS[idx % NODE_X_OFFSETS.length],
            y: STAGE_TOP_PAD + idx * NODE_STEP_Y,
          }));

          const fullTrailPoints = [
            { x: baseCenterX, y: 0 },
            ...nodeCoords,
            { x: baseCenterX, y: stageHeight },
          ];
          const fullCurveD = buildSmoothCurve(fullTrailPoints);

          // Determine how far the lit golden thread reaches in this chapter
          const unlockedInChapter = chapterDays.filter(
            (d) => d.day <= calendarEval.maxUnlockedDay
          ).length;
          const litPoints =
            unlockedInChapter > 0
              ? [
                  { x: baseCenterX, y: 0 },
                  ...nodeCoords.slice(0, unlockedInChapter),
                  ...(unlockedInChapter === chapterDays.length
                    ? [{ x: baseCenterX, y: stageHeight }]
                    : []),
                ]
              : [];
          const litCurveD = litPoints.length >= 2 ? buildSmoothCurve(litPoints) : '';

          const gradId = `goldRoseThread-${chapter.id}`;

          return (
            <React.Fragment key={chapter.id}>
              {chapterIdx > 0 && (
                <div className="inter-chapter-bridge" aria-hidden="true">
                  <span className="bridge-stem" />
                  <span className="bridge-jewel">
                    <Sparkles size={13} />
                  </span>
                  <span className="bridge-stem" />
                </div>
              )}

              <div className="chapter-section">
                <div
                  className="chapter-illustrated-card"
                  style={{ '--chapter-accent': chapter.accentColor } as React.CSSProperties}
                >
                  <img
                    src={chapter.illustration}
                    alt={chapter.title}
                    className="chapter-banner-art"
                  />
                  <div className="chapter-banner-overlay">
                    <span className="chapter-roman">
                      {chapter.roman} • Days {chapter.dayRange[0]}–{chapter.dayRange[1]}
                    </span>
                    <h3>{chapter.title}</h3>
                  </div>
                </div>

                {/* Deterministic Connected SVG + Ornament Stage */}
                <div
                  className="connected-chapter-stage"
                  style={{ height: `${stageHeight}px` }}
                >
                  <svg
                    className="chapter-trail-svg"
                    viewBox={`0 0 ${STAGE_WIDTH} ${stageHeight}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fde68a" />
                        <stop offset="55%" stopColor="#fb7185" />
                        <stop offset="100%" stopColor="#fbbf24" />
                      </linearGradient>
                    </defs>

                    {/* Frosted Glass Base Path */}
                    <path
                      d={fullCurveD}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.16)"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <path
                      d={fullCurveD}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.34)"
                      strokeWidth="2.2"
                      strokeDasharray="6 8"
                      strokeLinecap="round"
                    />

                    {/* Lit Golden-Rose Connection Thread */}
                    {litCurveD && (
                      <>
                        <path
                          d={litCurveD}
                          fill="none"
                          stroke="rgba(251, 191, 36, 0.32)"
                          strokeWidth="13"
                          strokeLinecap="round"
                        />
                        <path
                          d={litCurveD}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth="5.5"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </svg>

                  {chapterDays.map((dayEntry, idx) => {
                    const coord = nodeCoords[idx];
                    const isUnlockedByDate = dayEntry.day <= calendarEval.maxUnlockedDay;
                    const reflection = reflections[dayEntry.day];
                    const isUnwrapped = Boolean(reflection);
                    const hasNote = Boolean(reflection?.note.trim());
                    const isMilestone = dayEntry.day % 6 === 0;
                    const isNextUp =
                      isUnlockedByDate &&
                      !isUnwrapped &&
                      !payload.days
                        .slice(0, dayEntry.day - 1)
                        .some(
                          (prev) =>
                            prev.day <= calendarEval.maxUnlockedDay && !reflections[prev.day]
                        );

                    const horizonBadge =
                      HORIZON_META[dayEntry.horizon ?? 'our_lifetime'].shortLabel;

                    let stateClass = 'locked';
                    if (isUnwrapped) stateClass = 'completed';
                    else if (isUnlockedByDate) stateClass = 'ready';

                    return (
                      <div
                        key={dayEntry.day}
                        className="positioned-trail-node"
                        style={{
                          left: `${coord.x}px`,
                          top: `${coord.y}px`,
                        }}
                      >
                        {isNextUp && (
                          <div className="next-up-callout">
                            <span>OPEN DEC {dayEntry.day}</span>
                          </div>
                        )}

                        <button
                          type="button"
                          className={`duo-ornament-node ${stateClass} ${
                            isMilestone ? 'milestone' : ''
                          }`}
                          onClick={() => handleTapDayNode(dayEntry)}
                          aria-label={`December ${dayEntry.day}`}
                        >
                          <span className="node-top-face">
                            {isUnwrapped ? (
                              <Check size={22} strokeWidth={3} />
                            ) : isUnlockedByDate ? (
                              isMilestone ? (
                                <Gift size={23} />
                              ) : (
                                <Heart size={23} fill="currentColor" />
                              )
                            ) : (
                              <Lock size={19} />
                            )}
                            <span className="node-day-num">Dec {dayEntry.day}</span>
                          </span>
                        </button>

                        <div className="node-side-caption glass-caption-pill">
                          {isUnwrapped ? (
                            <>
                              <strong>{dayEntry.headline || `December ${dayEntry.day}`}</strong>
                              <span className="node-reflection-tag">
                                {reflection.mood ? MOOD_META[reflection.mood].emoji : '✨'}{' '}
                                {hasNote ? 'Note saved' : horizonBadge}
                              </span>
                            </>
                          ) : isUnlockedByDate ? (
                            <>
                              <strong>Tap to Open</strong>
                              <span className="node-reflection-tag">{horizonBadge}</span>
                            </>
                          ) : (
                            <span className="muted-lock-label">Dec {dayEntry.day}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* Bridge Into December 24th Keepsake Book */}
        <div className="inter-chapter-bridge" aria-hidden="true">
          <span className="bridge-stem lit" />
          <span className="bridge-jewel">
            <BookOpen size={13} />
          </span>
          <span className="bridge-stem lit" />
        </div>

        {/* December 24th Keepsake Book Card */}
        <div className="climax-card card-surface">
          <img
            src="/assets/keepsake-book.png"
            alt="Christmas keepsake book"
            className="climax-book-img"
          />
          <div className="climax-card-body">
            <span className="eyebrow-pill">
              <BookOpen size={14} /> December 24th
            </span>
            <h3>Printable Keepsake Book</h3>
            <p>All 24 letters, photos, and your notes bound into printable pages.</p>
            <button
              type="button"
              className={calendarEval.canOpenBook ? 'primary-cta-btn' : 'secondary-btn'}
              onClick={onGoToBook}
            >
              <BookOpen size={18} />
              {calendarEval.canOpenBook ? 'Print Our Book' : 'Opens December 24'}
            </button>
          </div>
        </div>

        {/* Bridge Into December 25th Gift */}
        <div className="inter-chapter-bridge" aria-hidden="true">
          <span className="bridge-stem lit" />
          <span className="bridge-jewel">
            <Gift size={13} />
          </span>
          <span className="bridge-stem lit" />
        </div>

        {/* December 25th Finale Card */}
        <div className="climax-card finale-climax card-surface">
          <div className="climax-card-body">
            <span className="eyebrow-pill">
              <Gift size={14} /> December 25th
            </span>
            <h3>Christmas Morning Gift</h3>
            <p>
              {calendarEval.canOpenDay25
                ? 'Your final dedication and surprise clue are ready!'
                : 'Resting beneath the tree until Christmas Morning.'}
            </p>
            <button
              type="button"
              className={calendarEval.canOpenDay25 ? 'primary-cta-btn' : 'secondary-btn'}
              disabled={!calendarEval.canOpenDay25}
              onClick={() => {
                playChime('milestone', muted);
                confetti({ particleCount: 80, spread: 85, origin: { y: 0.6 } });
                setIsDay25Open(true);
              }}
            >
              {calendarEval.canOpenDay25 ? (
                <>
                  <Sparkles size={18} /> Open Day 25 Gift
                </>
              ) : (
                <>
                  <Lock size={16} /> Opens December 25
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <DayUnwrapModal
        dayEntry={activeDayModal}
        maxUnlockedDay={calendarEval.maxUnlockedDay}
        onNavigateDay={(targetDay) => {
          const found = payload.days[targetDay - 1];
          if (found && found.day <= calendarEval.maxUnlockedDay) {
            setActiveDayModal(found);
            playChime('tap', muted);
          }
        }}
        senderName={payload.senderName}
        recipientName={payload.recipientName}
        existingReflection={
          activeDayModal ? reflections[activeDayModal.day] : undefined
        }
        currentPlainDate={calendarEval.effectivePlainDate}
        onClose={() => setActiveDayModal(null)}
        onSaveReflection={onSaveReflection}
        muted={muted}
      />

      <Day25Modal
        isOpen={isDay25Open}
        onClose={() => setIsDay25Open(false)}
        finale={payload.day25}
        senderName={payload.senderName}
        recipientName={payload.recipientName}
        year={targetYear}
        onGoToBook={onGoToBook}
      />
    </section>
  );
};
