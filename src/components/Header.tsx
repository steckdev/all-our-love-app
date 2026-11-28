import React from 'react';
import {
  BookOpen,
  Feather,
  Gift,
  HeartHandshake,
  HelpCircle,
  RefreshCw,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  muted: boolean;
  onToggleMute: () => void;
  snowPaused: boolean;
  onToggleSnow: () => void;
  onOpenHelp: () => void;
  hasActiveGift: boolean;
  onSwitchGift?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  muted,
  onToggleMute,
  snowPaused,
  onToggleSnow,
  onOpenHelp,
  hasActiveGift,
  onSwitchGift,
}) => {
  return (
    <>
      <header className="aol-topbar no-print">
        <div className="aol-topbar-inner">
          <button
            type="button"
            className="brand-lockup-btn"
            onClick={() => onSelectTab('journey')}
          >
            <img src="/assets/app-icon.png" alt="" className="brand-icon-img" />
            <div className="brand-titles">
              <span className="brand-name">All Our Love</span>
              <span className="brand-tagline">25 Days of Dating My Spouse</span>
            </div>
          </button>

          <div className="topbar-actions">
            {hasActiveGift && onSwitchGift && (
              <button
                type="button"
                className="icon-circle-btn"
                onClick={onSwitchGift}
                title="Switch Gift Envelope"
                aria-label="Switch Gift Envelope"
              >
                <RefreshCw size={16} />
              </button>
            )}
            <button
              type="button"
              className={`icon-circle-btn ${!snowPaused ? 'snow-active-btn' : ''}`}
              onClick={onToggleSnow}
              aria-label={snowPaused ? 'Resume snowfall' : 'Pause snowfall'}
              title={snowPaused ? 'Resume snowfall' : 'Pause snowfall'}
            >
              <Snowflake size={17} />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute chimes' : 'Mute chimes'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onOpenHelp}
              aria-label="How Our Tradition Works"
            >
              <HelpCircle size={18} />
            </button>
          </div>
        </div>
      </header>

      <nav className="aol-bottom-nav no-print" aria-label="Primary App Navigation">
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'journey' ? 'active' : ''}`}
          aria-current={activeTab === 'journey' ? 'page' : undefined}
          onClick={() => onSelectTab('journey')}
        >
          <Gift size={20} />
          <span>24 Days</span>
        </button>

        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'studio' ? 'active' : ''}`}
          aria-current={activeTab === 'studio' ? 'page' : undefined}
          onClick={() => onSelectTab('studio')}
        >
          <Feather size={20} />
          <span>Write Letters</span>
        </button>

        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'exchange' ? 'active' : ''}`}
          aria-current={activeTab === 'exchange' ? 'page' : undefined}
          onClick={() => onSelectTab('exchange')}
        >
          <HeartHandshake size={20} />
          <span>Share &amp; Open</span>
        </button>

        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'book' ? 'active' : ''}`}
          aria-current={activeTab === 'book' ? 'page' : undefined}
          onClick={() => onSelectTab('book')}
        >
          <BookOpen size={20} />
          <span>Dec 24 Book</span>
        </button>
      </nav>
    </>
  );
};
