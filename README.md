# All Our Love — 25 Days of Dating My Spouse

An annual Christmas Advent web app (PWA) for spouses and long-term partners—inspired by *All For Love*—designed to celebrate cherished memories from **this past year** and **across your entire lifetime together**, culminating in a printable Christmas Eve Keepsake Book.

## Seasonal Experience

1. **Before December 1st — Candlelit Preparation & Partner Setup**
   - Guides both spouses through writing their 24 love letters, inviting their partner to wrap theirs too, and trading sealed Gift Envelopes with a shared **Secret Love Word**.
   - **72 Guided Prompts** separated across three distinct realms on every day:
     - `✨ This Past Year` — snapshots, quiet grace, and laughter from the past twelve months
     - `💍 Across Our Lifetime` — milestones from how you met, dated, married, and grew
     - `💛 Deep Gratitude` — heartfelt appreciation for who your spouse is
   - Each prompt includes hand-holding reflection sparks, tap-to-begin opening lines, a sweet example note, and automatic iPhone/camera photo framing.
2. **December 1 – December 23 — Daily Wax-Seal Unwrapping & Shared Reflections**
   - Unlocks one love envelope each morning according to the phone's local December calendar.
   - As each spouse reads their partner's letter, they can record their own heart reflection and snapshot right onto the memory.
3. **December 24 & 25 — Printable Christmas Keepsake Book & Finale**
   - Unlocks an `8.5" × 11"` print-ready heirloom book (`14-Page Classic Booklet` or `26-Page Heirloom Scrapbook`) on Christmas Eve, followed by the Day 25 Christmas Morning dedication & gift promise.

## Clean URL Query Overrides (For Previewing Any Stage)

No developer toggles clutter the couples' experience. To preview specific dates or the sample story via URL:

- `?demo=true` — Loads the complete sample spouse story (*Luke & Winona*)
- `?day=12` (or `?day=24`, `?day=25`) — Evaluates the calendar as `December <day>` of the current year
- `?date=2026-12-24` — Evaluates any specific `YYYY-MM-DD` calendar date (e.g., `?demo=true&day=24` opens the unlocked Christmas Eve Book)

## Development & Netlify Deployment

```bash
npm run dev
npm run build
npm run deploy
```
