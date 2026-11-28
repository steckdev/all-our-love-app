import type { GiftPayload } from '../types';
import { CHAPTERS, TWENTY_FOUR_GUIDES } from './prompts';

export function createShowcaseGift(year: number): GiftPayload {
  return {
    version: 1,
    giftId: 'showcase-all-our-love',
    year,
    createdAtIso: new Date().toISOString(),
    senderName: 'Luke',
    recipientName: 'Winona',
    coupleNickname: 'Forever Dates',
    relationshipMilestone: 'Cherishing moments from this year & across our whole love story',
    strictDecemberLock: false,
    days: TWENTY_FOUR_GUIDES.map((guide, idx) => {
      const opt = guide.options[guide.defaultHorizon];
      const chapterMeta = CHAPTERS.find((c) => c.id === guide.chapter);
      const includeIllustration = idx % 2 === 0 || idx === 23;
      return {
        day: guide.day,
        chapter: guide.chapter,
        horizon: guide.defaultHorizon,
        prompt: opt.prompt,
        headline: opt.headlineIdea,
        envelopeWhisper: guide.envelopeWhisperIdea,
        story: opt.sweetExample,
        memoryDateLabel:
          guide.defaultHorizon === 'this_year'
            ? `${year} Memory`
            : guide.defaultHorizon === 'our_lifetime'
              ? 'Across Our Years'
              : 'Always True',
        photoJpegDataUrl: includeIllustration ? chapterMeta?.illustration : undefined,
        photoCaption: opt.headlineIdea,
        dateNightMicroIdea: guide.microDateIdea,
      };
    }),
    day25: {
      headline: 'Christmas Morning: Our Cozy Winter Cabin Escape',
      dedicationLetter:
        'Merry Christmas morning, my love! Thank you for reliving all 24 days of memories from this past year and across our whole marriage with me. Loving you is the greatest adventure of my life.',
      christmasGiftClueOrPromise:
        'Peek tucked behind the lowest gold ribbon on the Christmas tree—inside the cream envelope are two nights away in January just for us!',
      photoJpegDataUrl: '/assets/chapter-forever.png',
    },
  };
}
