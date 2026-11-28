import React, { useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Heart,
  Lock,
  Printer,
} from 'lucide-react';
import type { DayEntry, UnlockedGiftRecord } from '../types';
import { CHAPTERS, HORIZON_META } from '../data/prompts';
import type { CalendarEvaluation, CherishedSummary } from '../utils/deviceLock';
import { MOOD_META } from './DayUnwrapModal';

interface KeepsakeBookProps {
  unlockedRecord: UnlockedGiftRecord | null;
  calendarEval: CalendarEvaluation;
  summary: CherishedSummary | null;
  onGoToExchange: () => void;
}

export const KeepsakeBook: React.FC<KeepsakeBookProps> = ({
  unlockedRecord,
  calendarEval,
  summary,
  onGoToExchange,
}) => {
  const [edition, setEdition] = useState<'compact' | 'deluxe'>('compact');
  const [includeHandwritingLines, setIncludeHandwritingLines] = useState(true);

  if (!unlockedRecord || !summary) {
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
            Open your spouse’s Gift Envelope first—all 24 letters and reflections unlock here for
            printing on December 24th.
          </p>
          <button type="button" className="primary-cta-btn" onClick={onGoToExchange}>
            Open Spouse’s Gift
          </button>
        </div>
      </section>
    );
  }

  const { payload, reflections } = unlockedRecord;

  if (!calendarEval.canOpenBook) {
    return (
      <section className="page-container no-print" aria-label="Keepsake Book Opens Dec 24">
        <div className="card-surface empty-book-state">
          <img
            src="/assets/keepsake-book.png"
            alt="Sealed Christmas Eve keepsake book"
            className="empty-book-hero"
          />
          <span className="eyebrow-pill">
            <Lock size={14} /> Opens Christmas Eve • December 24, {payload.year}
          </span>
          <h2 className="section-heading">Binding Your Memories...</h2>
          <p className="muted-copy">
            <strong>{summary.totalUnwrapped} of 24 letters</strong> opened •{' '}
            <strong>{summary.reflectionsWritten} reflections</strong> saved. Ready to print on
            December 24th!
          </p>

          <div className="book-lock-meta">
            <CalendarClock size={18} />
            <span>Today: {calendarEval.friendlyDateLabel}</span>
          </div>
        </div>
      </section>
    );
  }

  const dayPages: DayEntry[][] = [];
  if (edition === 'compact') {
    for (let i = 0; i < payload.days.length; i += 2) {
      dayPages.push(payload.days.slice(i, i + 2));
    }
  } else {
    for (const d of payload.days) {
      dayPages.push([d]);
    }
  }

  const totalPages = 1 + dayPages.length + 1;

  return (
    <div className="keepsake-book-experience">
      {/* Screen-Only Print Studio Controls */}
      <section className="page-container no-print" aria-label="Book Print Controls">
        <div className="card-surface print-controls-card">
          <div className="print-controls-header">
            <div>
              <span className="eyebrow-pill">
                <BookOpen size={14} /> Christmas Eve Keepsake Ready • {totalPages} Pages
              </span>
              <h2 className="section-heading">
                {payload.year} All Our Love Book
              </h2>
              <p className="muted-copy">
                Print on 8.5&quot; × 11&quot; Letter paper or Save as PDF.
              </p>
            </div>
            <button
              type="button"
              className="primary-cta-btn"
              onClick={() => window.print()}
            >
              <Printer size={18} /> Print / Save Keepsake Book
            </button>
          </div>

          <div className="print-options-bar">
            <fieldset className="segmented-fieldset">
              <legend className="visually-hidden">Choose book layout edition</legend>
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
                  Classic Booklet (2 Days / Page • 14 Pages)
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
                  Heirloom Scrapbook (1 Day / Page • 26 Pages)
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
                Include gentle ruled lines on un-journaled days for handwritten notes in pen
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
              <span>Written with all my love by {payload.senderName}</span>
              <strong>for {payload.recipientName}</strong>
            </div>

            {payload.relationshipMilestone && (
              <p className="cover-milestone">“{payload.relationshipMilestone}”</p>
            )}

            <div className="cover-stats-row">
              <div>
                <strong>December 1–24, {payload.year}</strong>
                <span>Annual Tradition</span>
              </div>
              <div>
                <strong>{summary.totalUnwrapped} of 24</strong>
                <span>Letters Treasured</span>
              </div>
              <div>
                <strong>{summary.reflectionsWritten}</strong>
                <span>Shared Reflections</span>
              </div>
            </div>

            <footer className="cover-footer">
              Page 1 of {totalPages} • Bound on Christmas Eve, {payload.year}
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
                <span>All Our Love • Christmas {payload.year}</span>
                <span>
                  {payload.senderName} &amp; {payload.recipientName}
                </span>
              </header>

              <div className="sheet-entries-container">
                {entries.map((entry) => {
                  const ch = CHAPTERS.find((c) => c.id === entry.chapter);
                  const horizonLabel = HORIZON_META[entry.horizon ?? 'our_lifetime'].shortLabel;
                  const refl = reflections[entry.day];
                  return (
                    <section key={entry.day} className="printed-day-block">
                      <div className="printed-day-header">
                        <div>
                          <span className="printed-day-kicker">
                            DECEMBER {entry.day} • {ch?.roman.toUpperCase()} •{' '}
                            {horizonLabel.toUpperCase()}
                          </span>
                          <h2 className="printed-day-headline">
                            {entry.headline.trim() || `December ${entry.day}: Loving You`}
                          </h2>
                        </div>
                        {entry.memoryDateLabel && (
                          <span className="printed-era-tag">{entry.memoryDateLabel}</span>
                        )}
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
                          <p>
                            {entry.story.trim() ||
                              `A quiet December reminder of how deeply I treasure our life together.`}
                          </p>
                          <span className="printed-sender-sig">— {payload.senderName}</span>
                        </div>
                      </div>

                      {(refl?.note.trim() || refl?.reflectionPhotoJpegDataUrl) ? (
                        <div className="printed-reflection-box">
                          <div className="printed-reflection-header">
                            <strong>
                              <Heart size={12} fill="currentColor" /> {payload.recipientName}’s
                              Memory &amp; Heart Note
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
                          <span>{payload.recipientName}’s Handwritten Reflection:</span>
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
        <article className="book-print-sheet book-finale-sheet">
          <div className="book-ornate-frame finale-ornate-frame">
            <span className="cover-top-ornament">✦ DECEMBER 24 &amp; 25 DEDICATION ✦</span>
            <h2 className="finale-print-title">
              {payload.day25.headline || `Merry Christmas, ${payload.recipientName}`}
            </h2>

            {payload.day25.photoJpegDataUrl && (
              <figure className="printed-polaroid finale-printed-polaroid">
                <img src={payload.day25.photoJpegDataUrl} alt="Christmas Dedication" />
              </figure>
            )}

            <div className="finale-dedication-prose">
              <p>
                {payload.day25.dedicationLetter.trim() ||
                  `Twenty-four December days down, and a lifetime of Decembers still ahead of us. Thank you for being my best friend, my favorite date, and my home.`}
              </p>
            </div>

            {payload.day25.christmasGiftClueOrPromise.trim() && (
              <div className="printed-gift-certificate">
                <strong>The 25th Gift Promise</strong>
                <p>{payload.day25.christmasGiftClueOrPromise}</p>
              </div>
            )}

            <div className="printed-signatures-grid">
              <div className="sig-line-block">
                <div className="sig-line" />
                <span>{payload.senderName}</span>
              </div>
              <div className="sig-line-block">
                <div className="sig-line" />
                <span>{payload.recipientName}</span>
              </div>
            </div>

            <footer className="cover-footer">
              Page {totalPages} of {totalPages} • All Our Love Tradition • {payload.year}
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
};
