import React from 'react';
import { Gift, Heart, Sparkles } from 'lucide-react';
import type { Day25Finale } from '../types';
import { ModalDialog } from './ModalDialog';

interface Day25ModalProps {
  isOpen: boolean;
  onClose: () => void;
  finale: Day25Finale;
  senderName: string;
  recipientName: string;
  year: number;
  onGoToBook: () => void;
}

export const Day25Modal: React.FC<Day25ModalProps> = ({
  isOpen,
  onClose,
  finale,
  senderName,
  recipientName,
  year,
  onGoToBook,
}) => {
  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`December 25, ${year} • Christmas Morning`}
      subtitle={`A final gift wrapped with love from ${senderName}`}
      maxWidth="600px"
    >
      <div className="revealed-letter-flow">
        <article className="love-letter-sheet finale-sheet">
          <span className="eyebrow-pill">
            <Sparkles size={14} /> The 25th Day of Christmas
          </span>
          <h2 className="letter-headline">
            {finale.headline || `Merry Christmas, ${recipientName}!`}
          </h2>

          {finale.photoJpegDataUrl && (
            <figure className="letter-polaroid">
              <img src={finale.photoJpegDataUrl} alt="Christmas Morning Finale" />
            </figure>
          )}

          <div className="letter-body-text">
            {(
              finale.dedicationLetter ||
              `Thank you for sharing 24 days of warmth, laughter, and connection with me this December. Loving you is my greatest gift.`
            )
              .split('\n')
              .map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
          </div>

          {finale.christmasGiftClueOrPromise && (
            <div className="christmas-gift-reveal-box">
              <div className="gift-box-heading">
                <Gift size={20} />
                <strong>Your Christmas Gift Clue / Promise</strong>
              </div>
              <p>{finale.christmasGiftClueOrPromise}</p>
            </div>
          )}

          <p className="letter-signoff">— Forever your date, {senderName}</p>
        </article>

        <button
          type="button"
          className="primary-cta-btn full-width-btn"
          onClick={() => {
            onClose();
            onGoToBook();
          }}
        >
          <Heart size={18} /> Open Our Printable Keepsake Book
        </button>
      </div>
    </ModalDialog>
  );
};
