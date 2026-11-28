import React, { useState } from 'react';
import { BookOpen, CalendarHeart, Check, Feather, Heart, Share2 } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  const [sharedCopied, setSharedCopied] = useState(false);

  const handleShareWithFriends = async () => {
    const url = window.location.origin;
    const text = `Rediscover the magic of December together—wrap 24 daily love notes & photos and print a Christmas Eve Keepsake Book: ${url}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'All Our Love', text, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(text);
    setSharedCopied(true);
    setTimeout(() => setSharedCopied(false), 2500);
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="How Our Tradition Works"
      subtitle="For spouses, partners, fiancés & loved ones"
      maxWidth="500px"
    >
      <div className="guide-steps-list">
        <div className="guide-step">
          <div className="guide-step-icon">
            <Feather size={19} />
          </div>
          <div>
            <h2>1. Wrap 24 Notes Before Dec 1st</h2>
            <p>Answer guided prompts &amp; add favorite photos for someone you love.</p>
          </div>
        </div>

        <div className="guide-step">
          <div className="guide-step-icon">
            <Share2 size={19} />
          </div>
          <div>
            <h2>2. Share With a Secret Love Word</h2>
            <p>Send your Gift Envelope via AirDrop or Messages &amp; whisper your secret word.</p>
          </div>
        </div>

        <div className="guide-step">
          <div className="guide-step-icon">
            <CalendarHeart size={19} />
          </div>
          <div>
            <h2>3. Open One Note Each Morning</h2>
            <p>Each December day unlocks a memory—jot your own reflections as you read.</p>
          </div>
        </div>

        <div className="guide-step">
          <div className="guide-step-icon">
            <BookOpen size={19} />
          </div>
          <div>
            <h2>4. Print Your Christmas Eve Book</h2>
            <p>On Dec 24th, print your keepsake book—followed by your Day 25 surprise!</p>
          </div>
        </div>

        <div className="guide-privacy-note">
          <Heart size={15} fill="currentColor" />
          <span>
            Free, zero sign-ups &amp; 100% private—your photos and notes stay only on your phones.
          </span>
        </div>

        <button
          type="button"
          className="secondary-btn full-width-btn"
          onClick={handleShareWithFriends}
        >
          {sharedCopied ? (
            <>
              <Check size={16} /> Link Copied to Share!
            </>
          ) : (
            <>
              <Share2 size={16} /> Share Tradition With Friends or Neighbors
            </>
          )}
        </button>
      </div>
    </ModalDialog>
  );
};
