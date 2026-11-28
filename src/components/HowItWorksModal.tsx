import React from 'react';
import { BookOpen, CalendarHeart, Feather, Heart, Share2 } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="How Our Tradition Works"
      subtitle="24 days of love notes & a Christmas Eve book"
      maxWidth="500px"
    >
      <div className="guide-steps-list">
        <div className="guide-step">
          <div className="guide-step-icon">
            <Feather size={19} />
          </div>
          <div>
            <h2>1. Wrap 24 Notes Before Dec 1st</h2>
            <p>Both spouses answer guided prompts &amp; add favorite photos.</p>
          </div>
        </div>

        <div className="guide-step">
          <div className="guide-step-icon">
            <Share2 size={19} />
          </div>
          <div>
            <h2>2. Trade With a Secret Love Word</h2>
            <p>Send your Gift Envelope via AirDrop or Messages &amp; whisper your secret word.</p>
          </div>
        </div>

        <div className="guide-step">
          <div className="guide-step-icon">
            <CalendarHeart size={19} />
          </div>
          <div>
            <h2>3. Open One Note Each Morning</h2>
            <p>Each December day unlocks a new memory—jot your own reflections as you read.</p>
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
          <span>100% private—your photos and letters stay only on your phones.</span>
        </div>
      </div>
    </ModalDialog>
  );
};
