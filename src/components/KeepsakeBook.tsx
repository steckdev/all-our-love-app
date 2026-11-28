import React, { useState } from 'react';
import {
  BookOpen,
  Edit3,
  Feather,
  Gift,
  Heart,
  Lock,
  Printer,
} from 'lucide-react';
import type {
  DayEntry,
  GiftPayload,
  RecipientReflection,
  UnlockedGiftRecord,
} from '../types';
import { CHAPTERS, HORIZON_META, TWENTY_FOUR_GUIDES } from '../data/prompts';
import type { CalendarEvaluation, CherishedSummary } from '../utils/deviceLock';
import { MOOD_META } from './DayUnwrapModal';

interface KeepsakeBookProps {
  studioDraft: GiftPayload;
  unlockedRecord: UnlockedGiftRecord | null;
  calendarEval: CalendarEvaluation;
  summary: CherishedSummary | null;
  onGoToExchange: () => void;
  onJumpToStudioDay: (dayNum: number) => void;
}

export const KeepsakeBook: React.FC<KeepsakeBookProps> = ({
  studioDraft,
  unlockedRecord,
  calendarEval,
  summary,
  onGoToExchange,
  onJumpToStudioDay,
}) => {
  const studioWrittenCount = studioDraft.days.filter(
    (d) => d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)
  ).length;
  const hasAuthorDraft =
    studioWrittenCount > 0 ||
    studioDraft.senderName.trim().length > 0 ||
    studioDraft.recipientName.trim().length > 0;

  const [bookSource, setBookSource] = useState<'received' | 'draft'>(() =>
    unlockedRecord ? 'received' : 'draft'
  );
  const [edition, setEdition] = useState<'compact' | 'deluxe'>('compact');
  const [includeHandwritingLines, setIncludeHandwritingLines] = useState(true);

  const effectiveSource =
    bookSource === 'received' && unlockedRecord
      ? 'received'
      : hasAuthorDraft
        ? 'draft'
        : unlockedRecord
          ? 'received'
          : 'empty';

  if (effectiveSource === 'empty') {
    return (
      <section className="page-container no-print" aria-label="Christmas Keepsake Book">
        <div className="card-surface empty-book-state">
          <img
            src="/assets/keepsake-book.png"
            alt="Heirloom Christmas keepsake book"
            className="empty-book-hero"
          />
          <h2 className="section-heading">Christmas Eve Keepsake Book</h2>
          <p className="muted-copy">
            Write notes for your spouse or open their Gift Envelope to see your keepsake pages come
            to life!
          </p>
          <div className="prep-dual-btns">
            <button
              type="button"
              className="primary-cta-btn"
              onClick={() => onJumpToStudioDay(1)}
            >
              <Feather size={17} /> Start Writing Notes
            </button>
            <button type="button" className="secondary-btn" onClick={onGoToExchange}>
              Open Spouse’s Gift
            </button>
          </div>
        </div>
      </section>
    );
  }

  const isDraftMode = effectiveSource === 'draft';
  const activePayload: GiftPayload = isDraftMode ? studioDraft : unlockedRecord!.payload;
  const activeReflections: Record<number, RecipientReflection> = isDraftMode
    ? {}
    : unlockedRecord!.reflections;

  // For received gifts BEFORE Dec 24: only show already-opened days so future December surprises stay unspoiled!
  const visibleDays: DayEntry[] = isDraftMode
    ? activePayload.days
    : calendarEval.canOpenBook
      ? activePayload.days
      : activePayload.days.filter(
          (d) => d.day <= calendarEval.maxUnlockedDay && Boolean(activeReflections[d.day])
        );

  const dayPages: DayEntry[][] = [];
  if (edition === 'compact') {
    for (let i = 0; i < visibleDays.length; i += 2) {
      dayPages.push(visibleDays.slice(i, i + 2));
    }
  } else {
    for (const d of visibleDays) {
      dayPages.push([d]);
    }
  }

  const showFinalePage = isDraftMode || calendarEval.canOpenBook;
  const totalPages = 1 + dayPages.length + (showFinalePage ? 1 : 0);

  return (
    <div className="keepsake-book-experience">
      {/* Screen-Only Book Controls & Visibility Bar */}
      <section className="page-container no-print" aria-label="Book Print Controls">
        <div className="card-surface print-controls-card">
          {/* Switcher when user has BOTH a received gift and their own draft */}
          {unlockedRecord && hasAuthorDraft && (
            <div className="book-source-switcher">
              <button
                type="button"
                className={`mini-chip-btn ${effectiveSource === 'received' ? 'active' : ''}`}
                onClick={() => setBookSource('received')}
              >
                <Gift size={13} /> From {unlockedRecord.payload.senderName}
              </button>
              <button
                type="button"
                className={`mini-chip-btn ${effectiveSource === 'draft' ? 'active' : ''}`}
                onClick={() => setBookSource('draft')}
              >
                <Feather size={13} /> My Gift Draft ({studioWrittenCount}/24)
              </button>
            </div>
          )}

          <div className="print-controls-header">
            <div>
              <span className="eyebrow-pill">
                {isDraftMode ? (
                  <>
                    <Feather size={13} /> Author Book Preview • {studioWrittenCount}/24 Written
                  </>
                ) : calendarEval.canOpenBook ? (
                  <>
                    <BookOpen size={13} /> Ready to Print • {totalPages} Pages
                  </>
                ) : (
                  <>
                    <Lock size={13} /> {visibleDays.length}/24 Opened • Full Book Opens Dec 24
                  </>
                )}
              </span>
              <h2 className="section-heading">
                {isDraftMode
                  ? `Book Preview for ${activePayload.recipientName || 'Your Spouse'}`
                  : `${activePayload.year} All Our Love Book`}
              </h2>
              <p className="muted-copy">
                {isDraftMode
                  ? 'Live preview of how your notes & photos print on 8.5" × 11" pages. Tap any open day below to jump straight to writing it!'
                  : calendarEval.canOpenBook
                    ? 'Print on 8.5" × 11" Letter paper or Save as PDF.'
                    : 'Each note you open adds to your book below—all 24 pages unlock for printing on Christmas Eve!'}
              </p>
            </div>

            {(isDraftMode || calendarEval.canOpenBook) && (
              <button
                type="button"
                className="primary-cta-btn"
                onClick={() => window.print()}
              >
                <Printer size={18} /> Print / Save PDF
              </button>
            )}
          </div>

          <div className="print-options-bar">
            <fieldset className="segmented-fieldset">
              <legend className="visually-hidden">Book layout</legend>
              <div className="segmented-control">
                <input
                  type="radio"
                  id="edition-compact"
                  name="bookEdition"
                  className="visually-hidden"
                  checked={edition === 'compact'}
                  onChange={() => setEdition('compact')}
                />
                <label htmlFor="edition-compact" className="segment-label">
                  Classic (2 Days / Page)
                </label>

                <input
                  type="radio"
                  id="edition-deluxe"
                  name="bookEdition"
                  className="visually-hidden"
                  checked={edition === 'deluxe'}
                  onChange={() => setEdition('deluxe')}
                />
                <label htmlFor="edition-deluxe" className="segment-label">
                  Scrapbook (1 Day / Page)
                </label>
              </div>
            </fieldset>

            <div className="checkbox-inline-row">
              <input
                type="checkbox"
                id="handwriting-lines-toggle"
                checked={includeHandwritingLines}
                onChange={(e) => setIncludeHandwritingLines(e.target.checked)}
              />
              <label htmlFor="handwriting-lines-toggle">
                Include ruled lines for handwritten notes in pen
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Printable Heirloom Pages */}
      <div className="book-sheets-stack">
        {/* PAGE 1: Heirloom Cover Sheet */}
        <article className="book-print-sheet book-cover-sheet">
          <div className="book-ornate-frame">
            <div className="cover-top-ornament">✦ CHRISTMAS EVE KEEPSAKE BOOK ✦</div>
            <img
              src="/assets/wax-seal-crest.png"
              alt=""
              className="cover-crest-img"
            />
            <h1 className="cover-main-title">All Our Love</h1>
            <p className="cover-subtitle">
              Twenty-Four Days of Cherishing This Year &amp; Our Lifetime Together
            </p>

            <div className="cover-couple-names">
              <span>Written with all my love by {activePayload.senderName || 'Your Spouse'}</span>
              <strong>for {activePayload.recipientName || 'My Favorite Person'}</strong>
            </div>

            {activePayload.relationshipMilestone && (
              <p className="cover-milestone">“{activePayload.relationshipMilestone}”</p>
            )}

            <div className="cover-stats-row">
              <div>
                <strong>December 1–24, {activePayload.year}</strong>
                <span>Annual Tradition</span>
              </div>
              <div>
                <strong>
                  {isDraftMode
                    ? `${studioWrittenCount} of 24`
                    : `${summary?.totalUnwrapped ?? 0} of 24`}
                </strong>
                <span>{isDraftMode ? 'Notes Written' : 'Letters Treasured'}</span>
              </div>
              <div>
                <strong>{isDraftMode ? '24 Prompts' : summary?.reflectionsWritten ?? 0}</strong>
                <span>{isDraftMode ? 'Guided Journey' : 'Reflections'}</span>
              </div>
            </div>

            <footer className="cover-footer">
              Page 1 of {totalPages} • Christmas {activePayload.year}
            </footer>
          </div>
        </article>

        {/* STORY SPREAD PAGES */}
        {dayPages.map((entries, pageIdx) => {
          const pageNumber = pageIdx + 2;
          return (
            <article
              key={pageIdx}
              className={`book-print-sheet book-story-sheet ${
                edition === 'compact' ? 'two-up-sheet' : 'one-up-sheet'
              }`}
            >
              <header className="sheet-running-header">
                <span>All Our Love • Christmas {activePayload.year}</span>
                <span>
                  {activePayload.senderName || 'You'} &amp;{' '}
                  {activePayload.recipientName || 'Your Spouse'}
                </span>
              </header>

              <div className="sheet-entries-container">
                {entries.map((entry) => {
                  const ch = CHAPTERS.find((c) => c.id === entry.chapter);
                  const horizonLabel = HORIZON_META[entry.horizon ?? 'our_lifetime'].shortLabel;
                  const defaultHeadline =
                    TWENTY_FOUR_GUIDES[entry.day - 1].options[entry.horizon ?? 'our_lifetime']
                      .headlineIdea;
                  const refl = activeReflections[entry.day];
                  const isEntryWritten =
                    entry.story.trim().length > 0 || Boolean(entry.photoJpegDataUrl);

                  return (
                    <section key={entry.day} className="printed-day-block">
                      <div className="printed-day-header">
                        <div>
                          <span className="printed-day-kicker">
                            DECEMBER {entry.day} • {ch?.roman.toUpperCase()} •{' '}
                            {horizonLabel.toUpperCase()}
                          </span>
                          <h2 className="printed-day-headline">
                            {entry.headline.trim() || defaultHeadline}
                          </h2>
                        </div>
                        <div className="printed-header-right">
                          {entry.memoryDateLabel && (
                            <span className="printed-era-tag">{entry.memoryDateLabel}</span>
                          )}
                          {isDraftMode && (
                            <button
                              type="button"
                              className="draft-jump-pill no-print"
                              onClick={() => onJumpToStudioDay(entry.day)}
                            >
                              <Edit3 size={12} /> {isEntryWritten ? 'Edit' : 'Write'}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="printed-prompt-line">“{entry.prompt}”</p>

                      <div
                        className={`printed-day-content ${
                          entry.photoJpegDataUrl ? 'with-photo' : 'text-only'
                        }`}
                      >
                        {entry.photoJpegDataUrl && (
                          <figure className="printed-polaroid">
                            <img
                              src={entry.photoJpegDataUrl}
                              alt={entry.photoCaption || `December ${entry.day}`}
                            />
                            {entry.photoCaption && (
                              <figcaption>{entry.photoCaption}</figcaption>
                            )}
                          </figure>
                        )}

                        <div className="printed-story-prose">
                          {entry.story.trim() ? (
                            <p>{entry.story.trim()}</p>
                          ) : (
                            <p className="unwritten-placeholder-copy">
                              {isDraftMode
                                ? `(Waiting for your December ${entry.day} note—tap Write to add it!)`
                                : `A cherished December reminder of our love.`}
                            </p>
                          )}
                          <span className="printed-sender-sig">
                            — {activePayload.senderName || 'With Love'}
                          </span>
                        </div>
                      </div>

                      {(refl?.note.trim() || refl?.reflectionPhotoJpegDataUrl) ? (
                        <div className="printed-reflection-box">
                          <div className="printed-reflection-header">
                            <strong>
                              <Heart size={12} fill="currentColor" />{' '}
                              {activePayload.recipientName}’s Reflection
                            </strong>
                            {refl.mood && (
                              <span>
                                {MOOD_META[refl.mood].emoji} {MOOD_META[refl.mood].label}
                              </span>
                            )}
                          </div>
                          <div className="printed-reflection-body">
                            <p className="handwritten-print-note">{refl.note}</p>
                            {refl.reflectionPhotoJpegDataUrl && (
                              <img
                                src={refl.reflectionPhotoJpegDataUrl}
                                alt="Day snapshot"
                                className="printed-reflection-mini-img"
                              />
                            )}
                          </div>
                        </div>
                      ) : includeHandwritingLines ? (
                        <div className="printed-handwriting-box">
                          <span>
                            {activePayload.recipientName || 'Partner'}’s Handwritten Reflection:
                          </span>
                          <div className="ruled-line" />
                          <div className="ruled-line" />
                        </div>
                      ) : null}
                    </section>
                  );
                })}
              </div>

              <footer className="sheet-running-footer">
                <span>This Year &amp; Across Our Lifetime</span>
                <span>
                  Page {pageNumber} of {totalPages}
                </span>
              </footer>
            </article>
          );
        })}

        {/* FINAL PAGE: Christmas Eve & Day 25 Closing Dedication */}
        {showFinalePage && (
          <article className="book-print-sheet book-finale-sheet">
            <div className="book-ornate-frame finale-ornate-frame">
              <span className="cover-top-ornament">✦ DECEMBER 24 &amp; 25 DEDICATION ✦</span>
              <h2 className="finale-print-title">
                {activePayload.day25.headline ||
                  `Merry Christmas, ${activePayload.recipientName || 'My Love'}`}
              </h2>

              {activePayload.day25.photoJpegDataUrl && (
                <figure className="printed-polaroid finale-printed-polaroid">
                  <img
                    src={activePayload.day25.photoJpegDataUrl}
                    alt="Christmas Dedication"
                  />
                </figure>
              )}

              <div className="finale-dedication-prose">
                <p>
                  {activePayload.day25.dedicationLetter.trim() ||
                    `Twenty-four December days down, and a lifetime of Decembers still ahead of us. Thank you for being my best friend, my favorite date, and my home.`}
                </p>
              </div>

              {activePayload.day25.christmasGiftClueOrPromise.trim() && (
                <div className="printed-gift-certificate">
                  <strong>The 25th Gift Promise</strong>
                  <p>{activePayload.day25.christmasGiftClueOrPromise}</p>
                </div>
              )}

              <div className="printed-signatures-grid">
                <div className="sig-line-block">
                  <div className="sig-line" />
                  <span>{activePayload.senderName || 'Your Name'}</span>
                </div>
                <div className="sig-line-block">
                  <div className="sig-line" />
                  <span>{activePayload.recipientName || 'Spouse’s Name'}</span>
                </div>
              </div>

              <footer className="cover-footer">
                Page {totalPages} of {totalPages} • All Our Love • {activePayload.year}
              </footer>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
