import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Gift,
  Heart,
  KeyRound,
  MailOpen,
  Share2,
  Sparkles,
  UserPlus,
  Wand2,
} from 'lucide-react';
import type { EncryptedGiftEnvelope, GiftPayload } from '../types';
import { getRoleNoun } from '../data/prompts';
import {
  decryptGiftEnvelope,
  downloadGiftFile,
  encryptGiftPayload,
  generateRomanticPasscode,
  parseEnvelopeInput,
  serializeEnvelopeToFile,
  shareGiftDeviceToDevice,
} from '../utils/cryptoBundle';
import { playChime } from '../utils/sound';

interface GiftExchangeProps {
  studioDraft: GiftPayload;
  savedPasscode: string;
  savedHint: string;
  initialMode?: 'receive' | 'send';
  onSaveSecretMeta: (passcode: string, hint: string) => void;
  onGiftUnlocked: (payload: GiftPayload, isShowcase?: boolean) => Promise<void>;
  muted: boolean;
}

export const GiftExchange: React.FC<GiftExchangeProps> = ({
  studioDraft,
  savedPasscode,
  savedHint,
  initialMode = 'receive',
  onSaveSecretMeta,
  onGiftUnlocked,
  muted,
}) => {
  const [mode, setMode] = useState<'receive' | 'send'>(initialMode);
  const [inviteCopied, setInviteCopied] = useState(false);

  // Send State
  const [sendCode, setSendCode] = useState(savedPasscode || generateRomanticPasscode());
  const [sendHint, setSendHint] = useState(savedHint);
  const [showSendCode, setShowSendCode] = useState(true);
  const [encodedEnvelope, setEncodedEnvelope] = useState<EncryptedGiftEnvelope | null>(null);
  const [encodeBusy, setEncodeBusy] = useState(false);
  const [encodeFeedback, setEncodeFeedback] = useState<string | null>(null);
  const [encodeError, setEncodeError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // Receive State
  const [loadedEnvelope, setLoadedEnvelope] = useState<EncryptedGiftEnvelope | null>(null);
  const [unlockCode, setUnlockCode] = useState('');
  const [showUnlockCode, setShowUnlockCode] = useState(false);
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (savedPasscode) setSendCode(savedPasscode);
    if (savedHint) setSendHint(savedHint);
  }, [savedPasscode, savedHint]);

  useEffect(() => {
    if (!encodedEnvelope) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(window.location.origin, {
      width: 180,
      margin: 1,
      color: { dark: '#4c0519', light: '#fffaf5' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(null));
  }, [encodedEnvelope]);

  const roleLabel = getRoleNoun(studioDraft.relationshipRole);
  const wrappedCount = studioDraft.days.filter(
    (d) => d.story.trim().length > 0 || Boolean(d.photoJpegDataUrl)
  ).length;
  const photosCount =
    studioDraft.days.filter((d) => Boolean(d.photoJpegDataUrl)).length +
    (studioDraft.day25.photoJpegDataUrl ? 1 : 0);

  const handleInviteSpouse = async () => {
    const appUrl = window.location.origin;
    const message = `Let’s wrap 24 Days of Christmas love notes for each other before Dec 1st! ❤️ ${appUrl}`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'All Our Love',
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

  const handleSealEnvelope = async (e: React.FormEvent) => {
    e.preventDefault();
    setEncodeBusy(true);
    setEncodeError(null);
    setEncodeFeedback(null);

    try {
      onSaveSecretMeta(sendCode, sendHint);
      const env = await encryptGiftPayload(studioDraft, sendCode, sendHint);
      setEncodedEnvelope(env);
      setEncodeFeedback(
        `Sealed ${wrappedCount} notes${photosCount > 0 ? ` & ${photosCount} photos` : ''} for ${env.recipientName}!`
      );
      playChime('milestone', muted);
    } catch (err) {
      setEncodeError(err instanceof Error ? err.message : 'Could not seal envelope.');
    } finally {
      setEncodeBusy(false);
    }
  };

  const handleSendToSpouse = async () => {
    if (!encodedEnvelope) return;
    try {
      const outcome = await shareGiftDeviceToDevice(encodedEnvelope);
      setEncodeFeedback(
        outcome === 'shared'
          ? `Sent! Share your Secret Love Word ("${sendCode}") with ${encodedEnvelope.recipientName}.`
          : `Saved! Send the file & your Secret Love Word to ${encodedEnvelope.recipientName}.`
      );
    } catch {
      // Closed share sheet
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUnlockError(null);
    try {
      const text = await file.text();
      const parsed = parseEnvelopeInput(text);
      if (parsed.magic !== 'ALL-OUR-LOVE-V1') {
        throw new Error('Please choose the Gift Envelope your spouse sent you.');
      }
      setLoadedEnvelope(parsed);
      playChime('save', muted);
    } catch (err) {
      setUnlockError(
        err instanceof Error ? err.message : 'Please select your spouse’s Gift Envelope.'
      );
    }
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loadedEnvelope) return;

    setUnlockBusy(true);
    setUnlockError(null);
    try {
      const payload = await decryptGiftEnvelope(loadedEnvelope, unlockCode);
      playChime('unwrap', muted);
      await onGiftUnlocked(payload, false);
    } catch {
      setUnlockError('That Secret Love Word didn’t match—double-check with your spouse!');
    } finally {
      setUnlockBusy(false);
    }
  };

  return (
    <section className="page-container" aria-label="Share and Open Envelopes">
      <div className="card-surface exchange-hero-card">
        <div className="exchange-art-wrap compact-banner-art">
          <img
            src="/assets/gift-exchange-phones.png"
            alt="Two phones sharing a ribbon-tied love envelope"
            className="exchange-art-img"
          />
          <div className="exchange-art-overlay">
            <span className="eyebrow-pill">
              <Heart size={14} fill="currentColor" /> Heart to Heart
            </span>
            <h2 className="section-heading">Share &amp; Open Your Gift</h2>
          </div>
        </div>

        <div className="exchange-hero-body">
          <div className="couple-connection-pill">
            <span className="couple-endpoint">{studioDraft.senderName.trim() || 'You'}</span>
            <span className="couple-thread-line" aria-hidden="true">
              <span className="thread-glow-bar" />
              <span className="thread-heart-orb">
                <Heart size={13} fill="currentColor" />
              </span>
              <span className="thread-glow-bar" />
            </span>
            <span className="couple-endpoint">
              {studioDraft.recipientName.trim() || `Your ${roleLabel}`}
            </span>
          </div>

          {/* Sleek 1-Line Partner Invite Strip */}
          <div className="partner-invite-strip">
            <span>Wrapping for each other?</span>
            <button
              type="button"
              className="secondary-btn compact-btn"
              onClick={handleInviteSpouse}
            >
              {inviteCopied ? (
                <>
                  <Check size={15} /> Link Copied!
                </>
              ) : (
                <>
                  <UserPlus size={15} /> Invite {roleLabel}
                </>
              )}
            </button>
          </div>

          <fieldset className="segmented-fieldset">
            <legend className="visually-hidden">Open or send a gift</legend>
            <div className="segmented-control">
              <input
                type="radio"
                id="mode-receive"
                name="exchangeMode"
                checked={mode === 'receive'}
                onChange={() => setMode('receive')}
                className="visually-hidden"
              />
              <label htmlFor="mode-receive" className="segment-label">
                <MailOpen size={16} /> Open Gift
              </label>

              <input
                type="radio"
                id="mode-send"
                name="exchangeMode"
                checked={mode === 'send'}
                onChange={() => setMode('send')}
                className="visually-hidden"
              />
              <label htmlFor="mode-send" className="segment-label">
                <Gift size={16} /> Send Mine
              </label>
            </div>
          </fieldset>
        </div>
      </div>

      {mode === 'receive' ? (
        <div className="card-surface exchange-panel">
          <div className="welcome-envelope-illustration-row">
            <img src="/assets/wax-seal-crest.png" alt="" className="wax-seal-thumb" />
            <div>
              <h3 className="subsection-title">Open Your Gift Envelope</h3>
              <p className="muted-copy">Select the Gift Envelope they AirDropped or texted you.</p>
            </div>
          </div>

          <div className="import-dropzone">
            <input
              id="import-gift-file"
              type="file"
              accept=".allourlove,.love,.json,application/octet-stream,application/json,text/plain"
              className="visually-hidden"
              onChange={handleImportFile}
            />
            <label htmlFor="import-gift-file" className="primary-cta-btn full-width-btn">
              <Gift size={18} />
              Choose Gift Envelope
            </label>
          </div>

          {loadedEnvelope && (
            <form className="unlock-passcode-card" onSubmit={handleUnlockSubmit}>
              <div className="envelope-preview-badge">
                <img src="/assets/wax-seal-crest.png" alt="" className="wax-seal-thumb" />
                <div>
                  <strong>
                    For {loadedEnvelope.recipientName} — Love, {loadedEnvelope.senderName}
                  </strong>
                  <span>Christmas {loadedEnvelope.year}</span>
                </div>
              </div>

              {loadedEnvelope.hint && (
                <p className="code-hint-banner">
                  <strong>Clue:</strong> “{loadedEnvelope.hint}”
                </p>
              )}

              <div className="field-group">
                <label htmlFor="unlock-special-code">Secret Love Word</label>
                <div className="password-input-row">
                  <input
                    id="unlock-special-code"
                    name="unlockCode"
                    type={showUnlockCode ? 'text' : 'password'}
                    required
                    placeholder="e.g. MISTLETOE-PROMISE-26"
                    value={unlockCode}
                    onChange={(e) => {
                      setUnlockCode(e.target.value);
                      setUnlockError(null);
                    }}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    enterKeyHint="done"
                  />
                  <button
                    type="button"
                    className="icon-toggle-btn"
                    aria-pressed={showUnlockCode}
                    aria-label={showUnlockCode ? 'Hide word' : 'Show word'}
                    onClick={() => setShowUnlockCode((v) => !v)}
                  >
                    {showUnlockCode ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {unlockError && (
                <p className="status-banner error" role="alert">
                  {unlockError}
                </p>
              )}

              <button
                type="submit"
                className="primary-cta-btn full-width-btn"
                disabled={unlockBusy}
              >
                <KeyRound size={18} />
                {unlockBusy ? 'Opening...' : 'Unlock Our Story'}
              </button>
            </form>
          )}

          {unlockError && !loadedEnvelope && (
            <p className="status-banner error" role="alert">
              {unlockError}
            </p>
          )}
        </div>
      ) : (
        <div className="card-surface exchange-panel">
          <div className="welcome-envelope-illustration-row">
            <img src="/assets/wax-seal-crest.png" alt="" className="wax-seal-thumb" />
            <div>
              <h3 className="subsection-title">Seal With a Secret Word</h3>
              <p className="muted-copy">
                {wrappedCount}/24 notes{photosCount > 0 ? ` & ${photosCount} photos` : ''} ready
                for <strong>{studioDraft.recipientName || `your ${roleLabel.toLowerCase()}`}</strong>.
              </p>
            </div>
          </div>

          <form onSubmit={handleSealEnvelope} className="encode-form">
            <div className="field-group">
              <div className="label-with-action">
                <label htmlFor="send-special-code">Secret Love Word</label>
                <button
                  type="button"
                  className="ghost-pill-btn"
                  onClick={() => setSendCode(generateRomanticPasscode())}
                >
                  <Wand2 size={13} /> New Word
                </button>
              </div>
              <div className="password-input-row">
                <input
                  id="send-special-code"
                  name="sendCode"
                  type={showSendCode ? 'text' : 'password'}
                  required
                  minLength={4}
                  value={sendCode}
                  onChange={(e) => setSendCode(e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
                <button
                  type="button"
                  className="icon-toggle-btn"
                  aria-pressed={showSendCode}
                  aria-label={showSendCode ? 'Hide word' : 'Show word'}
                  onClick={() => setShowSendCode((v) => !v)}
                >
                  {showSendCode ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="send-code-hint">Optional Clue</label>
              <input
                id="send-code-hint"
                name="sendHint"
                type="text"
                placeholder="e.g. Check inside your stocking!"
                value={sendHint}
                onChange={(e) => setSendHint(e.target.value)}
              />
            </div>

            {encodeError && (
              <p className="status-banner error" role="alert">
                {encodeError}
              </p>
            )}

            <button
              type="submit"
              className="primary-cta-btn full-width-btn"
              disabled={encodeBusy}
            >
              <Sparkles size={18} />
              {encodeBusy ? 'Sealing...' : 'Seal My Gift Envelope'}
            </button>
          </form>

          {encodedEnvelope && (
            <div className="sealed-bundle-box" role="status">
              {encodeFeedback && <p className="status-banner success">{encodeFeedback}</p>}

              <div className="share-buttons-grid">
                <button
                  type="button"
                  className="primary-cta-btn"
                  onClick={handleSendToSpouse}
                >
                  <Share2 size={18} /> AirDrop / Send Envelope
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => downloadGiftFile(serializeEnvelopeToFile(encodedEnvelope))}
                >
                  <Download size={18} /> Save File
                </button>
              </div>

              <div className="gift-tag-card">
                <div className="gift-tag-text">
                  <span className="label-caps">Gift Card Tag</span>
                  <h4>For {encodedEnvelope.recipientName}</h4>
                  <p>Secret Love Word:</p>
                  <div className="special-code-pill">{sendCode}</div>
                </div>
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="QR code to open All Our Love"
                    className="gift-tag-qr"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
