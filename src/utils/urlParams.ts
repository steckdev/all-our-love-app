export interface UrlOverrideConfig {
  overrideIsoDate: string | null;
  loadShowcaseStory: boolean;
  initialTab: 'journey' | 'studio' | 'exchange' | 'book' | null;
}

/**
 * Reads clean URL query parameters for testing/showcasing any date or stage
 * without cluttering the couples' interface with developer controls.
 *
 * Supported parameters:
 * - `?date=2026-12-14` (any ISO YYYY-MM-DD calendar date)
 * - `?day=1..25` (shorthand for December day in the active year, e.g. `?day=24`)
 * - `?demo=true` or `?story=sample` (loads the complete sample spouse story)
 * - `?tab=studio|exchange|book|journey`
 */
export function parseUrlOverrides(defaultYear: number): UrlOverrideConfig {
  if (typeof window === 'undefined') {
    return { overrideIsoDate: null, loadShowcaseStory: false, initialTab: null };
  }

  const params = new URL(window.location.href).searchParams;

  let overrideIsoDate: string | null = null;
  const rawDate = params.get('date');
  const rawDay = params.get('day');

  if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
    overrideIsoDate = rawDate.trim();
  } else if (rawDay) {
    const dayNum = Number.parseInt(rawDay, 10);
    if (!Number.isNaN(dayNum) && dayNum >= 1 && dayNum <= 31) {
      overrideIsoDate = `${defaultYear}-12-${String(dayNum).padStart(2, '0')}`;
    }
  }

  const loadShowcaseStory =
    params.get('demo') === 'true' ||
    params.get('story') === 'sample' ||
    params.get('showcase') === 'true';

  const rawTab = params.get('tab');
  const initialTab =
    rawTab === 'studio' || rawTab === 'exchange' || rawTab === 'book' || rawTab === 'journey'
      ? rawTab
      : null;

  return {
    overrideIsoDate,
    loadShowcaseStory,
    initialTab,
  };
}
