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
import { CHAPTERS, HORIZON_META } from '../data/prompts';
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

const PATH_OFFSETS = [0, -40, -60, -28, 26, 58, 38, -16];

const AMBIENT_SNOWFLAKES = [
  { left: '8%', delay: '0s', duration: '14s', size: 6 },
  { left: '24%', delay: '3.5s', duration: '17s', size: 5 },
  { left: '42%', delay: '1.2s', duration: '15s', size: 7 },
  { left: '61%', delay: '4.8s', duration: '18s', size: 5 },
  { left: '79%', delay: '2.1s', duration: '16s', size: 6 },
  { left: '92%', delay: '5.4s', duration: '15s', size: 5 },
];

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
    return (
      <section className="page-container" aria-label="Prepare Your 24 Days of Love">
        <div className="ambient-snow-layer" aria-hidden="true">
          {AMBIENT_SNOWFLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="ambient-flake"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
        </div>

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
                  : 'Couples Christmas Tradition'}
              </span>
              <h2 className="hero-display-title">
                {isPreDecember
                  ? 'Wrap 24 Days of Love'
                  : 'Keep Dating Your Spouse'}
              </h2>
            </div>
          </div>

          <div className="hero-welcome-body">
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
              Wrap 24 favorite memories before Dec 1st, trade envelopes with a{' '}
              <strong>Secret Love Word</strong>, and print your shared{' '}
              <strong>Keepsake Book</strong> on Christmas Eve.
            </p>

            {/* Compact, Action-First 3-Step List */}
            <div className="prep-journey-cards">
              <div className="prep-compact-row">
                <span className="step-badge">1</span>
                <div className="prep-row-copy">
                  <strong>Write Your 24 Notes</strong>
                  <span>
                    {studioWrittenCount > 0
                      ? `${studioWrittenCount} of 24 wrapped`
                      : 'Guided prompts & photos'}
                  </span>
                </div>
                <button type="button" className="primary-cta-btn compact-cta" onClick={onGoToStudio}>
                  <Feather size={16} />
                  {studioWrittenCount > 0 ? `Write (${studioWrittenCount}/24)` : 'Start Writing'}
                </button>
              </div>

              <div className="prep-compact-row">
                <span className="step-badge">2</span>
                <div className="prep-row-copy">
                  <strong>Invite Your Spouse</strong>
                  <span>So you both wrap before Dec 1</span>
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

              <div className="prep-compact-row">
                <span className="step-badge">3</span>
                <div className="prep-row-copy">
                  <strong>Trade Gift Envelopes</strong>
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
      </section>
    );
  }

  // =========================================================================
  // DECEMBER 1 – DECEMBER 25+ UNWRAPPING JOURNEY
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
      <div className="ambient-snow-layer" aria-hidden="true">
        {AMBIENT_SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="ambient-flake"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>

      {/* Crisp Affectionate Summary Header */}
      <div className="cherished-header-card card-surface">
        <div className="cherished-couple-top">
          <span className="couple-gift-pill">{calendarEval.friendlyDateLabel}</span>
          <h2 className="journey-couple-title">
            For {payload.recipientName}, Love {payload.senderName}
          </h2>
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

      {/* Winding 24-Day Evergreen Trail */}
      <div className="advent-trail-wrapper">
        {CHAPTERS.map((chapter) => {
          const chapterDays = payload.days.filter((d) => d.chapter === chapter.id);
          return (
            <div key={chapter.id} className="chapter-section">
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

              <div className="winding-nodes-column">
                {chapterDays.map((dayEntry) => {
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

                  const offsetPx = PATH_OFFSETS[(dayEntry.day - 1) % PATH_OFFSETS.length];
                  const horizonBadge = HORIZON_META[dayEntry.horizon ?? 'our_lifetime'].shortLabel;

                  let stateClass = 'locked';
                  if (isUnwrapped) stateClass = 'completed';
                  else if (isUnlockedByDate) stateClass = 'ready';

                  return (
                    <div
                      key={dayEntry.day}
                      className="trail-node-row"
                      style={{ transform: `translateX(${offsetPx}px)` }}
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

                      <div className="node-side-caption">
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
          );
        })}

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
