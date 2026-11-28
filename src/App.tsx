import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AppTab,
  GiftPayload,
  RecipientReflection,
  UnlockedGiftRecord,
} from './types';
import { createBlankGiftDraft } from './data/prompts';
import { createShowcaseGift } from './data/demoGift';
import {
  clearUnlockedGift,
  loadStudioDraft,
  loadStudioSecretMeta,
  loadUnlockedGift,
  resetStudioDraft,
  saveStudioDraft,
  saveStudioSecretMeta,
  saveUnlockedGift,
} from './utils/storage';
import {
  type CalendarEvaluation,
  computeCherishedSummary,
  createDeviceBinding,
  evaluateSeasonalCalendar,
} from './utils/deviceLock';
import { getDeviceCalendarSnapshot } from './utils/temporal';
import { parseUrlOverrides } from './utils/urlParams';
import { Header } from './components/Header';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { AdventJourney } from './components/AdventJourney';
import { GiftStudio } from './components/GiftStudio';
import { GiftExchange } from './components/GiftExchange';
import { KeepsakeBook } from './components/KeepsakeBook';
import { HowItWorksModal } from './components/HowItWorksModal';
import { ModalDialog } from './components/ModalDialog';

export const App: React.FC = () => {
  const [booted, setBooted] = useState(false);
  const [defaultYear, setDefaultYear] = useState<number>(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<AppTab>('journey');
  const [studioTargetSlot, setStudioTargetSlot] = useState<number | undefined>(undefined);
  const [exchangeInitialMode, setExchangeInitialMode] = useState<'receive' | 'send'>('receive');

  // Studio state
  const [studioDraft, setStudioDraft] = useState<GiftPayload>(() =>
    createBlankGiftDraft(new Date().getFullYear())
  );
  const [savedPasscode, setSavedPasscode] = useState('');
  const [savedHint, setSavedHint] = useState('');

  // Active unlocked gift & calendar state
  const [unlockedRecord, setUnlockedRecord] = useState<UnlockedGiftRecord | null>(null);
  const [calendarEval, setCalendarEval] = useState<CalendarEvaluation | null>(null);
  const [urlOverrideDate, setUrlOverrideDate] = useState<string | null>(null);

  // UI modals & preferences (Snow is ON for browsing tabs, OFF by default in Write Letters unless enabled!)
  const [muted, setMuted] = useState(false);
  const [snowOnGeneral, setSnowOnGeneral] = useState(true);
  const [snowOnStudio, setSnowOnStudio] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSwitchGiftModalOpen, setIsSwitchGiftModalOpen] = useState(false);

  // Initial Boot: Temporal + IndexedDB + Clean URL Query Overrides
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const realSnap = await getDeviceCalendarSnapshot();
      const targetYear = realSnap.year;
      const overrides = parseUrlOverrides(targetYear);

      const [draft, secretMeta, existingUnlocked] = await Promise.all([
        loadStudioDraft(targetYear),
        loadStudioSecretMeta(),
        loadUnlockedGift(),
      ]);

      if (cancelled) return;

      let activeRecord = existingUnlocked;

      // Support `?demo=true` / `?story=sample` cleanly via URL query param without dev UI clutter
      if (overrides.loadShowcaseStory) {
        const showcasePayload = createShowcaseGift(targetYear);
        const binding = await createDeviceBinding(showcasePayload.giftId);
        activeRecord = {
          payload: showcasePayload,
          binding,
          isShowcase: true,
          reflections: {
            1: {
              day: 1,
              unwrappedAtIso: new Date().toISOString(),
              unwrappedPlainDate: `${targetYear}-12-01`,
              mood: 'butterflies',
              note: 'Reading this with my morning coffee brought back every butterfly from the day we met!',
            },
            2: {
              day: 2,
              unwrappedAtIso: new Date().toISOString(),
              unwrappedPlainDate: `${targetYear}-12-02`,
              mood: 'laughing',
              note: 'Two hours talking in the rain-soaked car—still the best date of my life. Let’s go out Friday!',
            },
          },
        };
      }

      const effectiveOverride =
        overrides.overrideIsoDate ??
        (overrides.loadShowcaseStory && realSnap.month !== 12
          ? `${targetYear}-12-06`
          : null);

      const initialEval = await evaluateSeasonalCalendar(
        activeRecord?.payload.year ?? targetYear,
        activeRecord?.binding,
        effectiveOverride
      );

      if (cancelled) return;
      setDefaultYear(targetYear);
      setStudioDraft(draft);
      setSavedPasscode(secretMeta.passcode);
      setSavedHint(secretMeta.hint);
      setUnlockedRecord(activeRecord);
      setUrlOverrideDate(effectiveOverride);
      setCalendarEval(initialEval);
      if (overrides.initialTab) {
        setActiveTab(overrides.initialTab);
      }
      setBooted(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Re-evaluate seasonal calendar whenever unlockedRecord changes
  useEffect(() => {
    if (!booted) return;
    let cancelled = false;

    (async () => {
      const evaluation = await evaluateSeasonalCalendar(
        unlockedRecord?.payload.year ?? defaultYear,
        unlockedRecord?.binding,
        urlOverrideDate
      );
      if (cancelled) return;
      setCalendarEval(evaluation);

      if (
        unlockedRecord &&
        !unlockedRecord.isShowcase &&
        !urlOverrideDate &&
        evaluation.updatedBinding &&
        evaluation.updatedBinding.lastVerifiedEpochMs !==
          unlockedRecord.binding.lastVerifiedEpochMs
      ) {
        await saveUnlockedGift({
          ...unlockedRecord,
          binding: evaluation.updatedBinding,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [booted, defaultYear, unlockedRecord, urlOverrideDate]);

  const cherishedSummary = useMemo(() => {
    if (!unlockedRecord) return null;
    return computeCherishedSummary(unlockedRecord.payload, unlockedRecord.reflections);
  }, [unlockedRecord]);

  const handleUpdateDraft = useCallback((next: GiftPayload) => {
    setStudioDraft(next);
    saveStudioDraft(next).catch(() => {});
  }, []);

  const handleResetDraft = useCallback(async () => {
    const fresh = await resetStudioDraft(defaultYear);
    setStudioDraft(fresh);
  }, [defaultYear]);

  const handleSaveSecretMeta = useCallback((code: string, hint: string) => {
    setSavedPasscode(code);
    setSavedHint(hint);
    saveStudioSecretMeta(code, hint).catch(() => {});
  }, []);

  const handleGiftUnlocked = useCallback(
    async (payload: GiftPayload, isShowcase = false) => {
      const binding = await createDeviceBinding(payload.giftId);
      const record: UnlockedGiftRecord = {
        payload,
        binding,
        reflections: {},
        isShowcase,
      };
      await saveUnlockedGift(record);
      setUnlockedRecord(record);
      setActiveTab('journey');
    },
    []
  );

  const handleSaveReflection = useCallback(
    async (reflection: RecipientReflection) => {
      if (!unlockedRecord) return;
      const nextRecord: UnlockedGiftRecord = {
        ...unlockedRecord,
        reflections: {
          ...unlockedRecord.reflections,
          [reflection.day]: reflection,
        },
      };
      setUnlockedRecord(nextRecord);
      if (!unlockedRecord.isShowcase) {
        await saveUnlockedGift(nextRecord);
      }
    },
    [unlockedRecord]
  );

  const handleCloseActiveGift = async () => {
    await clearUnlockedGift();
    setUnlockedRecord(null);
    setIsSwitchGiftModalOpen(false);
    setExchangeInitialMode('receive');
    setActiveTab('exchange');
  };

  if (!booted || !calendarEval) {
    return (
      <div className="boot-screen">
        <img src="/assets/wax-seal-crest.png" alt="" className="boot-crest" />
        <p>Lighting the candles...</p>
      </div>
    );
  }

  const isSnowVisible = activeTab === 'studio' ? snowOnStudio : snowOnGeneral;
  const handleToggleSnow = () => {
    if (activeTab === 'studio') {
      setSnowOnStudio((v) => !v);
    } else {
      setSnowOnGeneral((v) => !v);
    }
  };

  return (
    <div className="aol-app-shell">
      <SnowfallOverlay visible={isSnowVisible} />

      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        snowActive={isSnowVisible}
        onToggleSnow={handleToggleSnow}
        onOpenHelp={() => setIsHelpOpen(true)}
        hasActiveGift={Boolean(unlockedRecord)}
        onSwitchGift={() => setIsSwitchGiftModalOpen(true)}
      />

      <main className="aol-main-content">
        {activeTab === 'journey' && (
          <AdventJourney
            studioDraft={studioDraft}
            unlockedRecord={unlockedRecord}
            calendarEval={calendarEval}
            summary={cherishedSummary}
            onSaveReflection={handleSaveReflection}
            onGoToStudio={() => setActiveTab('studio')}
            onGoToSendExchange={() => {
              setExchangeInitialMode('send');
              setActiveTab('exchange');
            }}
            onGoToReceiveExchange={() => {
              setExchangeInitialMode('receive');
              setActiveTab('exchange');
            }}
            onGoToBook={() => setActiveTab('book')}
            muted={muted}
          />
        )}

        {activeTab === 'studio' && (
          <GiftStudio
            draft={studioDraft}
            initialDaySlot={studioTargetSlot}
            onChangeDraft={handleUpdateDraft}
            onResetDraft={handleResetDraft}
            onProceedToShare={() => {
              setExchangeInitialMode('send');
              setActiveTab('exchange');
            }}
            onPreviewBook={() => setActiveTab('book')}
            muted={muted}
          />
        )}

        {activeTab === 'exchange' && (
          <GiftExchange
            studioDraft={studioDraft}
            savedPasscode={savedPasscode}
            savedHint={savedHint}
            initialMode={exchangeInitialMode}
            onSaveSecretMeta={handleSaveSecretMeta}
            onGiftUnlocked={handleGiftUnlocked}
            muted={muted}
          />
        )}

        {activeTab === 'book' && (
          <KeepsakeBook
            studioDraft={studioDraft}
            unlockedRecord={unlockedRecord}
            calendarEval={calendarEval}
            summary={cherishedSummary}
            onGoToExchange={() => {
              setExchangeInitialMode('receive');
              setActiveTab('exchange');
            }}
            onJumpToStudioDay={(dayNum) => {
              setStudioTargetSlot(dayNum);
              setActiveTab('studio');
            }}
          />
        )}
      </main>

      <HowItWorksModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <ModalDialog
        isOpen={isSwitchGiftModalOpen}
        onClose={() => setIsSwitchGiftModalOpen(false)}
        title="Welcome a Different Gift Envelope?"
        subtitle="If you need to open a newly updated Gift Envelope from your spouse, you can switch envelopes here."
        maxWidth="460px"
      >
        <div className="modal-confirm-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setIsSwitchGiftModalOpen(false)}
            autoFocus
          >
            Keep Current Story
          </button>
          <button
            type="button"
            className="danger-btn"
            onClick={handleCloseActiveGift}
          >
            Switch Gift Envelope
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};

export default App;
