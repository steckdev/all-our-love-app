import type {
  ChapterId,
  DayEntry,
  GiftPayload,
  MemoryHorizon,
  RelationshipRole,
} from '../types';

export const RELATIONSHIP_ROLE_META: Record<
  RelationshipRole,
  { label: string; badge: string; possessive: string }
> = {
  spouse: { label: 'Spouse', badge: '💍 Spouse', possessive: 'your spouse' },
  partner: { label: 'Partner', badge: '❤️ Partner', possessive: 'your partner' },
  fiance: { label: 'Fiancé(e)', badge: '✨ Fiancé(e)', possessive: 'your fiancé(e)' },
  loved_one: { label: 'Loved One', badge: '🎁 Loved One', possessive: 'your loved one' },
};

export function getRoleNoun(role?: RelationshipRole): string {
  return RELATIONSHIP_ROLE_META[role ?? 'partner'].label;
}

export interface ChapterMeta {
  id: ChapterId;
  roman: string;
  title: string;
  subtitle: string;
  illustration: string;
  dayRange: [number, number];
  accentColor: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'sparks',
    roman: 'Chapter I',
    title: 'Where Our Love Began & Bloomed',
    subtitle: 'Days 1–6 • First sparks, cherished beginnings & moments that shaped us',
    illustration: '/assets/chapter-sparks.png',
    dayRange: [1, 6],
    accentColor: '#e11d48',
  },
  {
    id: 'dating',
    roman: 'Chapter II',
    title: 'Still Dating My Favorite Person',
    subtitle: 'Days 7–12 • Everyday laughter, little quirks & moments from this year',
    illustration: '/assets/chapter-dating.png',
    dayRange: [7, 12],
    accentColor: '#d97706',
  },
  {
    id: 'anchor',
    roman: 'Chapter III',
    title: 'Our Harbor Through Every Season',
    subtitle: 'Days 13–18 • Deep appreciation for how you love & steady our home',
    illustration: '/assets/chapter-anchor.png',
    dayRange: [13, 18],
    accentColor: '#059669',
  },
  {
    id: 'forever',
    roman: 'Chapter IV',
    title: 'Christmas Light & Our Years Ahead',
    subtitle: 'Days 19–24 • Holiday traditions, highlights of our year & forever dreams',
    illustration: '/assets/chapter-forever.png',
    dayRange: [19, 24],
    accentColor: '#b45309',
  },
];

export const HORIZON_META: Record<
  MemoryHorizon,
  { label: string; shortLabel: string; badge: string; description: string }
> = {
  this_year: {
    label: 'Cherished From This Year',
    shortLabel: 'This Past Year',
    badge: '✨ This Year',
    description: 'Relive a sweet snapshot, laugh, or quiet victory from the past twelve months.',
  },
  our_lifetime: {
    label: 'Across Our Lifetime Together',
    shortLabel: 'Our Lifetime',
    badge: '💍 Our Lifetime',
    description: 'Revisit a treasured milestone from how you met, dated, married, and grew.',
  },
  appreciation: {
    label: 'Heartfelt Appreciation',
    shortLabel: 'Deep Gratitude',
    badge: '💛 Appreciation',
    description: 'Celebrate who your spouse is and the everyday ways they love you.',
  },
};

export interface HorizonOption {
  horizon: MemoryHorizon;
  prompt: string;
  headlineIdea: string;
  memorySparks: [string, string, string]; // Hand-holding reflection questions
  sentenceStarters: [string, string];
  sweetExample: string;
}

export interface DayPromptGuide {
  day: number;
  chapter: ChapterId;
  defaultHorizon: MemoryHorizon;
  envelopeWhisperIdea: string;
  microDateIdea: string;
  options: Record<MemoryHorizon, HorizonOption>;
}

export const TWENTY_FOUR_GUIDES: DayPromptGuide[] = [
  {
    day: 1,
    chapter: 'sparks',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'A memory from the very beginning of us...',
    microDateIdea: 'Tonight: Make warm mugs of cocoa and each share your favorite memory of how your story started.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What is the very first detail, laugh, or feeling you remember from when we first met?',
        headlineIdea: 'The Moment You First Caught My Heart',
        memorySparks: [
          'Picture where you were standing—what did the room or day feel like?',
          'What about their smile, voice, or kindness immediately drew you in?',
          'How amazing is it that that single moment led to the life you share today?',
        ],
        sentenceStarters: [
          'Before we ever knew all the years ahead of us, I still remember the moment...',
          'When I close my eyes and picture us first meeting, the thing I see clearest is...',
        ],
        sweetExample:
          'Before we knew everything we would build together, I remember how your laugh made me feel instantly at ease. Even all these years later, seeing you across a room still gives me that exact warmth.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What moment from this past year reminded you all over again why you fell in love with your spouse?',
        headlineIdea: 'Falling in Love With You Again This Year',
        memorySparks: [
          'Think back over this year—was there a quiet evening, trip, or glance that stopped you in your tracks?',
          'What were the two of you doing right then?',
          'What did you silently think to yourself as you looked at them?',
        ],
        sentenceStarters: [
          'There was a moment this year when I looked over at you and thought...',
          'Even after all our seasons together, you made me fall in love all over again this year when...',
        ],
        sweetExample:
          'One evening this fall while you were laughing in the kitchen, I caught myself staring and thinking how lucky I am that I get to call you mine.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'As December begins, what is the #1 thing about being married to your spouse that fills you with gratitude?',
        headlineIdea: 'Day One of Celebrating Us',
        memorySparks: [
          'How does coming home to your spouse feel at the end of a long day?',
          'What gift does their presence bring into your everyday life?',
          'What wish do you have for the two of you this December?',
        ],
        sentenceStarters: [
          'As December begins, I want to wrap up 24 reminders of how deeply I treasure...',
          'Walking through life as your partner is my favorite gift because...',
        ],
        sweetExample:
          'Before the holiday rush gets loud, I wanted December 1st to start with a simple truth: being your spouse is the greatest joy of my life.',
      },
    },
  },
  {
    day: 2,
    chapter: 'sparks',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'A favorite date I still smile thinking about...',
    microDateIdea: 'Tonight: Split a favorite treat with two forks—no phones on the table.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Which early date from our relationship still makes you grin whenever it crosses your mind?',
        headlineIdea: 'An Early Date I’ll Never Forget',
        memorySparks: [
          'Where did you go—and did everything go smoothly or delightfully off-script?',
          'What did you talk about or laugh over?',
          'Would you go on that exact same date with them again this weekend?',
        ],
        sentenceStarters: [
          'If I could step back into one of our earliest dates for an evening, I’d choose...',
          'I still smile every time I remember our early date when...',
        ],
        sweetExample:
          'Remember when our plans fell apart in the rain and we ended up talking in the parked car for two hours? I knew right then I never wanted our conversation to end.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What was your absolute favorite date night or outing just the two of you shared this year?',
        headlineIdea: 'My Favorite Date With You This Year',
        memorySparks: [
          'Was it dressed up, a spontaneous lunch, or a simple walk together?',
          'What was the best part of having unhurried time just the two of you?',
          'What food, place, or joke made that outing memorable?',
        ],
        sentenceStarters: [
          'Of all the times we stole away together this year, my favorite was...',
          'Dating you this year was so fun, especially that day we...',
        ],
        sweetExample:
          'Sneaking out for that unhurried dinner this summer—where we lingered long after our plates were cleared—reminded me that you are still my favorite date.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Why is your spouse still your favorite person to sit across a table from?',
        headlineIdea: 'Forever My Favorite Company',
        memorySparks: [
          'How do they make even a simple errand or meal feel special?',
          'What do you love talking about together?',
          'How easy is it just being yourself around them?',
        ],
        sentenceStarters: [
          'We don’t even need fancy plans—just sitting across from you makes me happy because...',
          'You are still my favorite person in the world to talk to because...',
        ],
        sweetExample:
          'Whether it’s a corner booth at a restaurant or toast at our own counter, nobody makes me laugh or feel more understood than you.',
      },
    },
  },
  {
    day: 3,
    chapter: 'sparks',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'The quiet moment I knew you were my home...',
    microDateIdea: 'Tonight: Put on one slow song in the kitchen and sway together for two minutes.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'When did you quietly realize in your heart, "This person isn’t just someone I’m dating—they are my home"?',
        headlineIdea: 'When I Knew You Were Home',
        memorySparks: [
          'Was it a big milestone or a tiny, peaceful Sunday afternoon?',
          'What made you feel completely safe and known with them?',
          'How has that feeling of "home" deepened over the years?',
        ],
        sentenceStarters: [
          'It wasn’t a loud movie scene—it was that quiet moment when I realized...',
          'Home stopped being a place on a map for me the day you...',
        ],
        sweetExample:
          'When you fell asleep reading beside me one quiet evening early on, a wave of peace washed over me: I never needed to look anywhere else to belong.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'Describe a peaceful moment at home this year when you felt deeply content just being beside each other.',
        headlineIdea: 'Peace Right Beside You',
        memorySparks: [
          'Picture a morning coffee, rainy afternoon, or late-night talk from this year.',
          'What sounds or warmth filled the room?',
          'Why did that simple moment stick in your memory?',
        ],
        sentenceStarters: [
          'One of my most peaceful memories from this whole year was simply...',
          'The world felt completely calm this year on that day we...',
        ],
        sweetExample:
          'Listening to rain on the roof this October while we drank coffee on the couch—without needing to say a word—was pure magic to me.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'How does your spouse make your home feel warm, safe, and welcoming?',
        headlineIdea: 'The Warmth You Bring Into Our Home',
        memorySparks: [
          'What little touches, music, warmth, or care do they bring into your space?',
          'How does the house feel different the moment they walk through the door?',
          'Thank them for creating a refuge with you.',
        ],
        sentenceStarters: [
          'The second you walk through the front door, the whole house feels warmer because...',
          'Thank you for making our home a place filled with...',
        ],
        sweetExample:
          'You bring peace and warmth into every room you enter. Thank you for making our home my favorite sanctuary on earth.',
      },
    },
  },
  {
    day: 4,
    chapter: 'sparks',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'A laugh from this year I want to bottle up forever...',
    microDateIdea: 'Tonight: Queue up two songs you both love and listen together with the lights low.',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'When did the two of you laugh the hardest together this past year?',
        headlineIdea: 'Laughing Until Our Ribs Hurt',
        memorySparks: [
          'What absurd, funny, or unexpected moment got both of you laughing this year?',
          'Who started laughing first?',
          'How good did it feel to let go and just be silly together?',
        ],
        sentenceStarters: [
          'I still start grinning whenever I remember that moment this year when we laughed over...',
          'Nobody makes me laugh like you did this year when...',
        ],
        sweetExample:
          'I don’t think I laughed harder all year than that night in the kitchen when everything went sideways and we couldn’t stop giggling.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What song instantly transports you back to an unforgettable season of your love story?',
        headlineIdea: 'The Soundtrack of Our Story',
        memorySparks: [
          'Is it a road-trip song, your wedding song, or something you sang in the car?',
          'What memory plays in your mind whenever those first notes start?',
          'How does that song capture the two of you?',
        ],
        sentenceStarters: [
          'Every single time the opening notes of this song play, I’m right back with you...',
          'If our love story had a soundtrack, my favorite track will always be...',
        ],
        sweetExample:
          'Whenever our old road-trip song comes on, I’m immediately twenty-something again with the windows down and my hand in yours.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What about your spouse’s sense of humor or playfulness brightens your days?',
        headlineIdea: 'Your Joy Is My Favorite Sound',
        memorySparks: [
          'What expression do they make right before they crack a joke?',
          'How have their smiles lightened heavy days for you?',
          'Tell them how much you adore their laugh.',
        ],
        sentenceStarters: [
          'Your laugh is genuinely my favorite sound in our house because...',
          'Thank you for never letting us get too serious to laugh about...',
        ],
        sweetExample:
          'Your quick wit and crinkled-nose grin can rescue even my longest, most exhausting weekday in three seconds flat.',
      },
    },
  },
  {
    day: 5,
    chapter: 'sparks',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'When plans went sideways and we turned it into magic...',
    microDateIdea: 'Tonight: Bundle up for a 10-minute evening stroll to admire neighborhood Christmas lights.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What curveball, travel mishap, or unexpected detour over our years proved we make an unbeatable team?',
        headlineIdea: 'Us Against Every Curveball',
        memorySparks: [
          'Think of a flat tire, lost luggage, burnt dinner, or crazy move you tackled together.',
          'How did your partner turn frustration into teamwork or humor?',
          'Why would you pick them for every adventure again?',
        ],
        sentenceStarters: [
          'Nothing went according to plan that day, yet watching how we handled...',
          'One of my favorite proofs that we make the best team was when...',
        ],
        sweetExample:
          'Even when the itinerary fell apart, having you next to me turned a travel mess into a story we still tell with huge smiles.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'How did the two of you team up to navigate a busy or surprising moment this year?',
        headlineIdea: 'Side by Side Through This Year',
        memorySparks: [
          'Recall a week or project this year that took real teamwork.',
          'How did your spouse step up without hesitation?',
          'What made you proud of how the two of you handled it?',
        ],
        sentenceStarters: [
          'Looking back on this year, I loved how seamlessly the two of us teamed up when...',
          'I felt so grateful to have you in my corner this year during...',
        ],
        sweetExample:
          'Watching us divide and conquer that chaotic weekend this spring—still checking in on each other with hugs—made me so proud of our partnership.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Why is your spouse the very first person you want to tell whenever something good—or crazy—happens?',
        headlineIdea: 'Always My First Call',
        memorySparks: [
          'Whenever news happens during the day, why do you immediately reach for them?',
          'How do they celebrate your wins and listen to your stories?',
          'Remind them they are your best friend.',
        ],
        sentenceStarters: [
          'Whenever anything happens in my day, my very first instinct is to tell you because...',
          'Being married to my best friend means...',
        ],
        sweetExample:
          'No event in my day feels completely real until I’ve come home and told you all about it.',
      },
    },
  },
  {
    day: 6,
    chapter: 'sparks',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'A love note to our younger selves...',
    microDateIdea: 'Chapter I Milestone: Pull up one favorite older photo of the two of you tonight and take a cozy new selfie!',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'If you could whisper one message back in time to the two of us at the very start of our relationship, what would you tell us?',
        headlineIdea: 'A Whisper to Younger Us',
        memorySparks: [
          'Picture the two of you back when everything was brand new and uncertain.',
          'What sweet surprises or milestones would amaze your younger selves?',
          'How has your love grown richer than early butterflies alone?',
        ],
        sentenceStarters: [
          'If younger us could peek through our window tonight, they would be so moved to see...',
          'I wish I could tell the younger version of us: "Hold tight, because..."',
        ],
        sweetExample:
          'If those two kids from our first year could see the life and warmth we share tonight, they would breathe the happiest sigh of relief.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What photo of us from this past year captures a moment you never want to forget?',
        headlineIdea: 'My Favorite Snapshot of Us This Year',
        memorySparks: [
          'Scroll your camera roll from this year—which photo makes your heart swell?',
          'What was happening just outside the frame of that picture?',
          'Why do you love looking at the two of you in it?',
        ],
        sentenceStarters: [
          'Behind this snapshot from our year is a moment I want to remember forever...',
          'Whenever I look back at us from this past year, this memory shines brightest...',
        ],
        sweetExample:
          'You didn’t even realize how radiant you looked that afternoon, but I’ve looked back at that photo a dozen times this year with a full heart.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'How has loving your spouse grown sweeter with time compared to when you first started dating?',
        headlineIdea: 'Sweeter With Every Year',
        memorySparks: [
          'Early sparks are exciting—what makes deep, seasoned love even better?',
          'What trust or shorthand have you built together?',
          'Celebrate the history only the two of you share.',
        ],
        sentenceStarters: [
          'Early butterflies were wonderful, yet loving you today is even deeper because...',
          'Every year we add to our story makes me treasure...',
        ],
        sweetExample:
          'New love gets all the movie songs, but knowing every chapter of your heart—and still getting butterflies—is ten times better.',
      },
    },
  },
  {
    day: 7,
    chapter: 'dating',
    defaultHorizon: 'appreciation',
    envelopeWhisperIdea: 'A tiny everyday habit of yours I secretly adore...',
    microDateIdea: 'Tonight: Tuck a small handwritten sticky note somewhere your spouse will spot tomorrow morning.',
    options: {
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What tiny, everyday habit or quirk of your spouse secretly melts your heart every time you notice it?',
        headlineIdea: 'The Little Habit of Yours I Adore',
        memorySparks: [
          'Think about mornings, how they concentrate, how they laugh, or how they care for you.',
          'Do they even know you pay attention when they do it?',
          'Why does that small detail feel so endearingly "them"?',
        ],
        sentenceStarters: [
          'You probably don’t even realize I notice when you do this, but every time...',
          'One of the smallest everyday things about you that melts my heart is...',
        ],
        sweetExample:
          'You never ask for credit, but the way you always pour the first cup of coffee for me before pouring your own makes me feel loved every single morning.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What small new routine or sweet habit did the two of you enjoy together this year?',
        headlineIdea: 'Our Sweetest Little Routine This Year',
        memorySparks: [
          'Was it evening walks, a show you watched together, morning chats, or cooking?',
          'Why did those ordinary 15 minutes become the highlight of your day?',
          'Let’s carry that habit into the new year!',
        ],
        sentenceStarters: [
          'One of my favorite little rhythms we fell into this year was...',
          'I looked forward to those everyday moments this year whenever we...',
        ],
        sweetExample:
          'Our ten-minute evening porch chats this summer quickly became the best part of my entire day.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What endearing mannerism of your spouse has stayed wonderfully the same since the day you met?',
        headlineIdea: 'Unmistakably, Wonderfully You',
        memorySparks: [
          'What expression, gesture, or phrase have they had from year one?',
          'How does seeing it bring you comfort and joy?',
          'Tell them never to change it.',
        ],
        sentenceStarters: [
          'From our very first year until today, you still do that adorable thing where...',
          'Some things change with time, and I’m so glad you still...',
        ],
        sweetExample:
          'The way your eyes light up right before you share a surprise hasn’t changed a bit since our first Christmas together—never lose that.',
      },
    },
  },
  {
    day: 8,
    chapter: 'dating',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Officially asking my spouse out on a date...',
    microDateIdea: 'Tonight: Pick one date night for January and put it on both of your calendars!',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'If you were asking your spouse out on a dream winter date right now, how would the evening unfold?',
        headlineIdea: 'Excuse Me, Are You Free for a Date?',
        memorySparks: [
          'Set the scene: cozy cabin vibes, favorite restaurant, bookstore stroll, or stargazing?',
          'What would you order or do together without rushing?',
          'Remind them you never want to stop courting them.',
        ],
        sentenceStarters: [
          'Consider this your official invitation: I want to take my favorite person out for...',
          'My dream winter date night with you starts with...',
        ],
        sweetExample:
          'Are you free soon? I want to take you to a cozy corner booth, share warm appetizers, hold your hand across the table, and talk for hours.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Looking across all the places we’ve visited or explored together, where did you feel closest to each other?',
        headlineIdea: 'My Favorite Place We’ve Ever Been',
        memorySparks: [
          'Was it a big getaway or a tiny hometown spot just ten minutes away?',
          'What moment from that place lingers in your memory?',
          'Would you love to return there someday?',
        ],
        sentenceStarters: [
          'Of every place our footsteps have taken us over the years, my favorite was...',
          'Whenever I think about traveling through life with you, I picture us at...',
        ],
        sweetExample:
          'Wandering hand in hand with nowhere we had to be that weekend still feels like a postcard pinned inside my heart.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What still gives you genuine butterflies when your spouse gets dressed up—or smiles at you across a room?',
        headlineIdea: 'Still Crushing on My Spouse',
        memorySparks: [
          'Describe a recent time you caught yourself admiring how handsome/beautiful they are.',
          'What outfit, smile, or cozy flannel look do you love on them?',
          'Flirt with your spouse a little!',
        ],
        sentenceStarters: [
          'Just so we’re clear: I still get genuine butterflies whenever you...',
          'Years in, and I still catch my breath when I see you...',
        ],
        sweetExample:
          'Whether you’re dressed up for a holiday party or curled up in a cozy sweater, you still turn my head every single time.',
      },
    },
  },
  {
    day: 9,
    chapter: 'dating',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'An inside joke nobody else on earth would get...',
    microDateIdea: 'Tonight: Before turning out the lamp, share three tiny moments from today that made you smile.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What inside joke, shared look, or silly phrase between the two of us would make zero sense to anyone else?',
        headlineIdea: 'Our Secret Language for Two',
        memorySparks: [
          'Where did that inside joke originally come from?',
          'How does a single glance across a crowded room say a whole paragraph between you?',
          'Why do you love sharing a private world only the two of you speak?',
        ],
        sentenceStarters: [
          'All it takes is one tiny look across a crowded room and we’re both thinking...',
          'One of my favorite pieces of our private language is...',
        ],
        sweetExample:
          'I love that in the middle of a noisy room, one quick eyebrow raise from you tells me an entire paragraph and makes me bite back a laugh.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What funny phrase, meme, or lighthearted moment became a new running joke in our house this year?',
        headlineIdea: 'This Year’s Funniest Running Joke',
        memorySparks: [
          'What silly moment from the past few months kept coming back up?',
          'How did it lighten busy days around the house?',
          'Smile as you write it down for your Christmas book!',
        ],
        sentenceStarters: [
          'Nothing made me grin faster this year than our running joke about...',
          'This year gave us a classic new household memory when...',
        ],
        sweetExample:
          'Every time one of us repeats that line from earlier this year, my mood lifts instantly.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'How well does your spouse know your heart without you even having to explain?',
        headlineIdea: 'Known Completely by You',
        memorySparks: [
          'When can they tell right away that you need a hug, snack, or quiet break?',
          'How rare and comforting is it to be understood like that?',
          'Thank them for paying close attention to your heart.',
        ],
        sentenceStarters: [
          'Before I even say a word out loud, you somehow always notice when...',
          'One of the greatest gifts of marriage with you is feeling completely known when...',
        ],
        sweetExample:
          'You can read my whole day in the first two seconds after I walk in, and you always meet me with exactly the grace I need.',
      },
    },
  },
  {
    day: 10,
    chapter: 'dating',
    defaultHorizon: 'appreciation',
    envelopeWhisperIdea: 'A compliment I don’t say out loud nearly enough...',
    microDateIdea: 'Tonight: Share a full, unhurried 20-second hug in the hallway.',
    options: {
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What sincere compliment do you think in your head often, yet don’t say out loud nearly enough?',
        headlineIdea: 'What I Admire So Deeply in You',
        memorySparks: [
          'Think about their character, kindness, creativity, work ethic, or gentleness.',
          'When did you notice that quality shining recently?',
          'Put it in writing so they can reread it anytime they need encouragement.',
        ],
        sentenceStarters: [
          'Life moves fast, so I want this written in ink: I am constantly in awe of...',
          'I don’t tell you nearly often enough how deeply I admire...',
        ],
        sweetExample:
          'I watch how generously and patiently you treat the people around you, and it makes me proud every single day to stand beside you.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What moment from this year showed off your spouse’s kindness or big heart in a way you’ll never forget?',
        headlineIdea: 'Watching Your Kindness Shine This Year',
        memorySparks: [
          'Recall how they cared for family, a friend, a neighbor, or you this year.',
          'What did that reveal about who they truly are?',
          'Tell them you noticed.',
        ],
        sentenceStarters: [
          'My heart swelled watching how kindly you showed up this year when...',
          'One moment this year that reminded me how good your heart is was...',
        ],
        sweetExample:
          'Watching how thoughtfully you showed up when someone needed care this year reminded me I married the kindest soul I know.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Over the years we’ve been together, what strength in your spouse have you grown to respect more and more?',
        headlineIdea: 'Respect That Grows Every Year',
        memorySparks: [
          'How have years of real life revealed their true steadiness and integrity?',
          'How does their strength inspire you?',
          'Honor the person they have been across seasons.',
        ],
        sentenceStarters: [
          'The longer I’m married to you, the deeper my respect grows for...',
          'Across every chapter we’ve walked through, you have consistently...',
        ],
        sweetExample:
          'Year after year, your integrity and quiet steadiness make me trust and admire you even more than the year before.',
      },
    },
  },
  {
    day: 11,
    chapter: 'dating',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Why ordinary Tuesdays with you beat everything else...',
    microDateIdea: 'Tonight: Brew warm tea or cider and trade 5-minute shoulder rubs on the couch.',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'Forget big vacations for a second—what ordinary weekday moment from this year felt quietly magical?',
        headlineIdea: 'Magic in Our Ordinary Days',
        memorySparks: [
          'Think of cooking dinner together, folding warm laundry, grocery runs, or couch talks.',
          'Why do simple days with them never feel boring?',
          'Celebrate the beauty of your everyday life.',
        ],
        sentenceStarters: [
          'Big milestones are wonderful, yet one of my favorite ordinary moments this year was...',
          'Even an unremarkable Tuesday with you feels special, like that evening we...',
        ],
        sweetExample:
          'Cooking a late dinner together while talking through our days makes eighty percent of marriage—and with you, I love that eighty percent.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Think back to our very first home or early days living together—what sweet memory makes you nostalgic?',
        headlineIdea: 'From Our First Little Corner to Now',
        memorySparks: [
          'Remember hand-me-down furniture, tiny kitchens, or late-night floor picnics?',
          'What felt rich about those days even when things were simple?',
          'Look how lovingly you’ve built your life since then.',
        ],
        sentenceStarters: [
          'I still get nostalgic thinking back to our early days together when...',
          'From mismatched dishes to today, my favorite memory of building our home is...',
        ],
        sweetExample:
          'Even when our table was tiny and wobbly, eating dinner across from you made us feel like the richest couple in town.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What daily comfort does your spouse bring to your mornings or bedtimes?',
        headlineIdea: 'Beginning & Ending Every Day With You',
        memorySparks: [
          'Do you love sleepy morning hellos or tucking in at night?',
          'How does ending the day beside them reset everything?',
          'Share how much those bookends of the day mean to you.',
        ],
        sentenceStarters: [
          'No matter how wild a day gets, ending it next to you always...',
          'Waking up and realizing you’re right beside me...',
        ],
        sweetExample:
          'Exhaling at 10 PM when my feet finally warm up next to yours is my favorite ritual of every single day.',
      },
    },
  },
  {
    day: 12,
    chapter: 'dating',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'Halfway to Christmas—and still completely smitten...',
    microDateIdea: 'Halfway Celebration: Clink glasses (sparkling cider, cocoa, or wine) beside the Christmas lights tonight!',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Halfway to Christmas! Looking across our whole marriage, what is one promise or dream we’ve already seen come true?',
        headlineIdea: 'Living Prayers & Dreams We Once Wished For',
        memorySparks: [
          'Remember what the two of you once hoped and prayed for years ago?',
          'Which part of your life right now is an answered wish?',
          'Pause together tonight and celebrate how far you’ve come.',
        ],
        sentenceStarters: [
          'Twelve days into December, I paused to realize we are living a dream we once wished for...',
          'Years ago we hoped for this, and today I get to look around and see...',
        ],
        sweetExample:
          'Today I stopped and realized that the warm life we used to daydream about years ago is the exact life we get to wake up in now.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'Halfway through Advent! What was a shared milestone or sweet victory from the first half of this year?',
        headlineIdea: 'Celebrating What We Built This Year',
        memorySparks: [
          'Think back to winter, spring, or summer of this year.',
          'What goal, memory, or family moment deserves a celebratory toast tonight?',
          'Cheer for what you accomplished side by side.',
        ],
        sentenceStarters: [
          'Halfway to Christmas, I want to raise a glass to what we did this year when...',
          'Looking back on earlier this year, I’m still smiling about...',
        ],
        sweetExample:
          'Here’s to us halfway through December—and to everything we navigated with love and grace earlier this year!',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Twelve days of notes in—what makes continuing to "date your spouse" so joyful with them?',
        headlineIdea: 'Twelve Days In, Forever Smitten',
        memorySparks: [
          'How has pausing to write and share these memories felt so far?',
          'Why will you never stop pursuing their heart?',
          'Remind them they are your forever Valentine and Christmas wish.',
        ],
        sentenceStarters: [
          'Writing these notes for you has reminded me all over again that...',
          'I never want to stop dating you, flirting with you, and...',
        ],
        sweetExample:
          'Twelve days in and I already feel like 24 notes won’t be nearly enough to hold everything I adore about you.',
      },
    },
  },
  {
    day: 13,
    chapter: 'anchor',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Thank you for being my calm in the storm this year...',
    microDateIdea: 'Tonight: Ask each other, "What is one small thing I can take off your plate tomorrow?"',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'Think of a stressful or exhausting week from this past year—how did your spouse step in and steady your heart?',
        headlineIdea: 'My Calm Harbor This Year',
        memorySparks: [
          'Recall a week when work, family, or life felt overwhelming this year.',
          'Did they listen patiently, take over tasks, or simply hold you?',
          'Let them know how deeply that anchored you.',
        ],
        sentenceStarters: [
          'During that overwhelming week this year, you stepped right in and...',
          'When everything felt loud and stressful this year, you were my harbor by...',
        ],
        sweetExample:
          'That week in the fall when I felt stretched to my limit, you quietly handled dinner, dimmed the lights, and reminded me we carry things together.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Looking back at a hard season we weathered together in the past, how did it make our bond unbreakable?',
        headlineIdea: 'Stronger Through Every Storm',
        memorySparks: [
          'Every marriage walks through tough valleys—how did you hold onto each other?',
          'What did you learn about your spouse’s loyalty in that season?',
          'Honor the resilience of your love.',
        ],
        sentenceStarters: [
          'Walking through hard seasons with you proved to me forever that...',
          'Looking back on what we’ve weathered side by side, I’m so grateful you...',
        ],
        sweetExample:
          'Fair-weather romance is easy, but seeing how fiercely and gently you stood beside me when life got hard sealed my heart to yours forever.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What happens to your stress the moment your spouse wraps their arms around you?',
        headlineIdea: 'Safe in Your Arms',
        memorySparks: [
          'Describe the physical sigh of relief when they hug you.',
          'Why does their voice or touch calm racing thoughts?',
          'Thank them for being your safe place.',
        ],
        sentenceStarters: [
          'The instant you wrap your arms around me after a hard day...',
          'Your hug has a quiet magic that immediately...',
        ],
        sweetExample:
          'My shoulders literally drop two inches the moment you pull me into a hug in the kitchen.',
      },
    },
  },
  {
    day: 14,
    chapter: 'anchor',
    defaultHorizon: 'appreciation',
    envelopeWhisperIdea: 'I see all the quiet things you carry for us...',
    microDateIdea: 'Tonight: Light a single candle on the table during dinner—even if dinner is takeout or soup!',
    options: {
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What behind-the-scenes care, effort, or daily sacrifice does your spouse make that deserves heartfelt thanks?',
        headlineIdea: 'Nothing You Do Goes Unseen',
        memorySparks: [
          'Think of all the invisible work that keeps your life and household running.',
          'Name 2 or 3 specific things they quietly handle without complaint.',
          'Speak gratitude directly over their faithfulness.',
        ],
        sentenceStarters: [
          'So much of what makes our life warm happens quietly because you...',
          'I want you to know I see every unseen thing you carry, especially...',
        ],
        sweetExample:
          'From remembering every detail to working so tirelessly for our family—none of your quiet love goes unnoticed. Thank you with my whole heart.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'When did your spouse go out of their way to surprise, spoil, or care for you this year?',
        headlineIdea: 'When You Cared for Me So Sweetly',
        memorySparks: [
          'Maybe when you were tired, under the weather, or celebrating something.',
          'What thoughtful gesture did they do?',
          'How treasured did it make you feel?',
        ],
        sentenceStarters: [
          'I felt so deeply cared for this year on that day you...',
          'Thank you for going out of your way this year when...',
        ],
        sweetExample:
          'When I wasn’t feeling my best this year and you brought warm soup and handled the whole evening without me asking, I felt so cherished.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What generous sacrifice has your spouse made over our years together so that you or your family could thrive?',
        headlineIdea: 'Your Generous Heart Across the Years',
        memorySparks: [
          'Reflect on moves, career seasons, late nights, or selfless choices.',
          'How has their generosity shaped your life?',
          'Honor their devotion.',
        ],
        sentenceStarters: [
          'I will never forget the selfless way you put us first when...',
          'Across our years together, your generosity has shown up again and again...',
        ],
        sweetExample:
          'You have poured your whole heart into building our life, and I never take a single ounce of your devotion for granted.',
      },
    },
  },
  {
    day: 15,
    chapter: 'anchor',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'A moment this year I beamed with pride for you...',
    microDateIdea: 'Tonight: Each share one moment from this year where you were proud of how the other showed up.',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'When were you proudest of your spouse during this past year?',
        headlineIdea: 'In the Front Row Cheering for You',
        memorySparks: [
          'Did they tackle something brave, learn something new, or handle a tough situation with grace?',
          'What did it feel like watching them from your front-row seat?',
          'Remind them you are their #1 fan.',
        ],
        sentenceStarters: [
          'I beamed with pride watching you this year when...',
          'You handled so much with grace and courage this year, especially...',
        ],
        sweetExample:
          'Watching you step into challenges this year without ever losing your warmth or integrity made me so proud to be yours.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Looking across the years, how have you watched your spouse blossom and grow into an incredible person?',
        headlineIdea: 'Watching You Shine Over the Years',
        memorySparks: [
          'Think of all the roles, passions, and seasons they’ve grown into.',
          'What excites you about getting a lifetime seat beside their journey?',
          'Celebrate their growth.',
        ],
        sentenceStarters: [
          'Having a front-row seat to your life over the years has been amazing, especially watching you...',
          'From when I first knew you until today, seeing you grow into...',
        ],
        sweetExample:
          'Getting to witness every chapter of who you are becoming is one of the greatest privileges of my life.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What unique gift or talent does your spouse bring to the world that nobody else does quite like them?',
        headlineIdea: 'Nobody Does It Quite Like You',
        memorySparks: [
          'Is it how they build things, listen, host, lead, solve problems, or create warmth?',
          'When do they look most alive doing what they love?',
          'Encourage that spark in them!',
        ],
        sentenceStarters: [
          'I love watching you in your element whenever you...',
          'The world is genuinely brighter because of your gift for...',
        ],
        sweetExample:
          'When you light up talking about something you care about, I fall in love with your mind and heart all over again.',
      },
    },
  },
  {
    day: 16,
    chapter: 'anchor',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'How loving you has made me a better human...',
    microDateIdea: 'Tonight: Curl up under one shared blanket and play 3 rounds of "Remember when..."',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'How has being loved by your spouse softened, grown, or shaped you into a better person over the years?',
        headlineIdea: 'Better Because of Loving You',
        memorySparks: [
          'Have they taught you patience, joy, slowing down, courage, or forgiveness?',
          'Who were you before their love steadied you?',
          'Thank them for how their love shapes you.',
        ],
        sentenceStarters: [
          'Before you, I used to rush right past so much—loving you taught me...',
          'Being married to you has gently shaped me into a better person by...',
        ],
        sweetExample:
          'Loving you taught me to slow down, listen deeply, and savor the life right in front of us instead of always rushing to the next checklist.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What gentle lesson or perspective did the two of you learn together this year?',
        headlineIdea: 'What This Year Taught Us Together',
        memorySparks: [
          'How did this year draw you closer or clarify what matters most?',
          'What clutter did you learn to let go of together?',
          'Celebrate growing wiser hand in hand.',
        ],
        sentenceStarters: [
          'Walking through this year beside you reminded me what truly matters...',
          'One thing I’m grateful we learned together this year is...',
        ],
        sweetExample:
          'This year reminded both of us that protecting our peace and time together matters far more than saying yes to every busyness.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'How does your spouse extend grace and forgiveness in a way that keeps your marriage tender?',
        headlineIdea: 'Thank You for Your Tender Grace',
        memorySparks: [
          'Marriage is two imperfect people choosing grace—how do they model that?',
          'How quickly do they reach for reconciliation and warmth?',
          'Thank them for keeping your hearts soft toward each other.',
        ],
        sentenceStarters: [
          'Thank you for always choosing tenderness and grace with me, even when...',
          'Our love stays warm because you always meet imperfect moments with...',
        ],
        sweetExample:
          'Thank you for always choosing connection over pride and keeping our marriage the safest, gentlest place to land.',
      },
    },
  },
  {
    day: 17,
    chapter: 'anchor',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Shutting out the busy world—just the two of us...',
    microDateIdea: 'Tonight: Switch off bright overhead lights and spend the evening solely by tree lights & lamps.',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'Recall a cozy evening from this year when the two of you shut out the busy world and enjoyed your little sanctuary.',
        headlineIdea: 'Our Cozy Sanctuary From the World',
        memorySparks: [
          'Maybe a snowy or rainy night in, late-night snacks, or movie night.',
          'How good did it feel having nowhere else to be?',
          'Invite that exact peace into tonight!',
        ],
        sentenceStarters: [
          'Outside the world was busy, yet one night this year inside our walls...',
          'One of my coziest memories with you from these past months was...',
        ],
        sweetExample:
          'That chilly evening when we locked the door early, pulled on warm socks, and talked by lamplight felt better than any five-star resort.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What is the coziest winter or snow-day memory from anywhere in our relationship history?',
        headlineIdea: 'Snowed In & Perfectly Happy',
        memorySparks: [
          'Picture cold weather outside, warm blankets or firelight inside.',
          'What made being "stuck inside" together pure bliss?',
          'Relive the warmth of that memory.',
        ],
        sentenceStarters: [
          'Whenever winter winds blow outside, I remember that cozy day we...',
          'Being snowed in with you is never a problem—just like when...',
        ],
        sweetExample:
          'When the storm rolled in and the power flickered, playing cards with you by candlelight became one of my all-time favorite winter memories.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'In the middle of December’s holiday hustle, how does your spouse help you breathe and enjoy the season?',
        headlineIdea: 'Peace in the Middle of December',
        memorySparks: [
          'Holidays can get hectic—how does being with them bring back the wonder?',
          'What permission can you give each other to rest this week?',
          'Remind them that presence beats perfection.',
        ],
        sentenceStarters: [
          'Even when December calendars fill up, sitting beside you reminds me...',
          'With you, Christmas doesn’t have to be complicated to feel magical because...',
        ],
        sweetExample:
          'All the shopping lists and errands fade into the background the moment we sit beside the tree lights together.',
      },
    },
  },
  {
    day: 18,
    chapter: 'anchor',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'Choosing you all over again, in every season...',
    microDateIdea: 'Chapter III Milestone: Hold hands for one quiet minute tonight and share one hope for your home.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Think back to the vows or promises we made—what fresh promise do you want to speak over your spouse today?',
        headlineIdea: 'Choosing You All Over Again',
        memorySparks: [
          'Knowing everything you know now about life and marriage, how wholeheartedly would you say "I do" again today?',
          'What heartfelt promise do you want them to carry into the coming year?',
          'Write a mini love vow from the heart.',
        ],
        sentenceStarters: [
          'If I stood across from you today to choose my life partner all over again...',
          'Through every bright morning and every heavy season ahead, I promise you...',
        ],
        sweetExample:
          'If I had a thousand lifetimes to choose from, I would walk straight across every room to find your hand again. I promise to keep dating your heart forever.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'How did our love grow deeper, steadier, or closer over the course of this year?',
        headlineIdea: 'Closer Today Than January First',
        memorySparks: [
          'Compare today to the start of the year—how have you grown closer?',
          'What deepened your trust or tenderness over these twelve months?',
          'Celebrate the quiet growth of your marriage.',
        ],
        sentenceStarters: [
          'Looking from January to December of this year, I love how much closer we’ve grown in...',
          'This year deepened my love for you in a brand-new way through...',
        ],
        sweetExample:
          'Walking through these past twelve months hand in hand left me trusting, admiring, and cherishing you even more than when the year began.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What makes you feel luckiest that out of eight billion people on earth, your paths intertwined?',
        headlineIdea: 'The Best "Yes" of My Life',
        memorySparks: [
          'Marvel for a moment at all the tiny turns that brought you two together.',
          'What would life miss without their laugh and love?',
          'Tell them they are your greatest blessing.',
        ],
        sentenceStarters: [
          'Sometimes I stop and marvel that out of everyone in this world, I get to love...',
          'Saying yes to doing life with you remains...',
        ],
        sweetExample:
          'Every good chapter in my life has your fingerprints all over it. Loving you is the easiest, best yes I ever spoke.',
      },
    },
  },
  {
    day: 19,
    chapter: 'forever',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'My favorite Christmas memory we’ve ever shared...',
    microDateIdea: 'Tonight: Watch 20 minutes of a favorite holiday movie side by side with warm blankets.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Across all the Christmases we have celebrated together, which holiday memory glows warmest in your heart?',
        headlineIdea: 'Our Unforgettable Christmas Memory',
        memorySparks: [
          'Remember your very first Christmas together, a funny tree, a snowy drive, or a quiet morning?',
          'What details—sights, scents, music—come rushing back?',
          'Why does that December stand out?',
        ],
        sentenceStarters: [
          'Of every December we’ve celebrated together, the snapshot etched in my heart is...',
          'Remember that Christmas when the two of us...',
        ],
        sweetExample:
          'I still smile remembering our tiny crooked first Christmas tree—we barely had ornaments, yet sitting beneath its lights with you felt magical.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'What has been your favorite festive or cozy moment of this holiday season with your spouse so far?',
        headlineIdea: 'Savoring This December With You',
        memorySparks: [
          'Think of decorating, music in the car, wrapping gifts, or sharing these daily notes!',
          'How has sharing this December intentionally felt different?',
          'Capture this December while you’re right inside it!',
        ],
        sentenceStarters: [
          'Already this December, my favorite moment beside you has been...',
          'Slowing down to savor this holiday season with you...',
        ],
        sweetExample:
          'Watching your face light up over the little moments this month has made this December feel calmer, warmer, and sweeter than ever.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'How does your spouse bring childlike wonder, generosity, or warmth into the holidays?',
        headlineIdea: 'You Are My Christmas Magic',
        memorySparks: [
          'Do they love picking thoughtful gifts, baking, lights, or music?',
          'How does their spirit make the holidays special for everyone around them?',
          'Thank them for bringing the warmth.',
        ],
        sentenceStarters: [
          'Christmas genuinely feels like Christmas to me because of the way you...',
          'I love watching the warmth and magic you bring to December whenever...',
        ],
        sweetExample:
          'The thought and heart you pour into making December special turns our whole home into a place of wonder.',
      },
    },
  },
  {
    day: 20,
    chapter: 'forever',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'A tradition of ours I want when our hair is silver...',
    microDateIdea: 'Tonight: Stand by the Christmas tree, pick one ornament each, and tell the story behind it.',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Which tradition of ours—sweet, simple, or delightfully silly—do you hope we are still doing when our hair is silver?',
        headlineIdea: 'Traditions Until Our Hair Is Silver',
        memorySparks: [
          'Picture the two of you decades from now on a snowy December morning.',
          'What pajama ritual, breakfast, ornament, or tradition will still be yours?',
          'Celebrate building an heirloom marriage.',
        ],
        sentenceStarters: [
          'Decades from now when our hair is silver, I hope every December we are still...',
          'One tradition just between us that I never want to outgrow is...',
        ],
        sweetExample:
          'Forty Christmases from now, I hope we’re still drinking coffee in our pajamas by the tree lights and reading back stacks of these love books.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'Why are you excited to make this "24 Days of Love & Christmas Eve Book" an annual tradition for our marriage?',
        headlineIdea: 'Starting Our Favorite New Tradition',
        memorySparks: [
          'Imagine collecting one printed chapter of your love story every Christmas Eve!',
          'How fun will it be pulling this year’s book off the shelf five years from now?',
          'Tell them how much you’ve loved creating this for them.',
        ],
        sentenceStarters: [
          'Picturing a shelf of these Christmas Eve books—one for each year we love each other...',
          'Creating this 24-day story for you this year made me realize...',
        ],
        sweetExample:
          'I love knowing that years from now we’ll pull down our 2026 Christmas Book and relive every laugh and memory from this chapter of us.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'What family legacy of warmth and love are you proudest to be building alongside your spouse?',
        headlineIdea: 'The Love Story We’re Writing Together',
        memorySparks: [
          'Think about how your love sets the tone for your home and everyone who visits.',
          'What values and warmth define the two of you?',
          'Honor the legacy you’re building daily.',
        ],
        sentenceStarters: [
          'I am so proud of the warmth and love we are building inside our walls...',
          'Every guest who steps into our life feels the love we share because...',
        ],
        sweetExample:
          'Building a home anchored in laughter, kindness, and genuine affection with you is the proudest work of my life.',
      },
    },
  },
  {
    day: 21,
    chapter: 'forever',
    defaultHorizon: 'appreciation',
    envelopeWhisperIdea: 'Brightest warmth on the longest night of winter...',
    microDateIdea: 'Winter Solstice Night: Step outside together for 60 seconds, look up at the winter stars, and share a kiss.',
    options: {
      appreciation: {
        horizon: 'appreciation',
        prompt: 'On the Winter Solstice—the longest night of the year—how does your spouse bring light and warmth into your world?',
        headlineIdea: 'My Warmest Light on Solstice Night',
        memorySparks: [
          'December 21st is the shortest day and longest night of winter.',
          'How do their smile, encouragement, and love chase away cold or dark days?',
          'Write them a glowing winter solstice note.',
        ],
        sentenceStarters: [
          'Tonight is the longest night of winter, yet my world feels bright because...',
          'No winter night ever feels cold or dark when I’m with you, because...',
        ],
        sweetExample:
          'Even on the shortest, darkest day of winter, walking through our door feels like stepping into warm sunlight because you are inside.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'Recall a sunny, golden-hour memory from warmer months this year that still warms you up tonight.',
        headlineIdea: 'Golden Sunlight From Our Year',
        memorySparks: [
          'Flash back to a warm summer evening, patio dinner, walk, or weekend from this year.',
          'What did the air and sunlight feel like beside them?',
          'Bring a splash of summer warmth into December 21st!',
        ],
        sentenceStarters: [
          'On the deepest night of winter, I’m warming up by remembering that sunny day this year when...',
          'One golden-hour snapshot of you from this past summer I still carry is...',
        ],
        sweetExample:
          'Remember that warm summer evening walk when twilight lasted forever? Your smile in that golden light has kept me warm all winter.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'When has your spouse been a literal ray of hope during an uncertain chapter of your life?',
        headlineIdea: 'Always My Steady Light',
        memorySparks: [
          'Think of a time when their belief in you lit the path forward.',
          'What encouraging words did they speak over you?',
          'Thank them for believing in you.',
        ],
        sentenceStarters: [
          'Whenever the road ahead looked uncertain, your belief in me...',
          'You have been a steady lantern beside me through every season, especially...',
        ],
        sweetExample:
          'Your unwavering belief in us has lit up every crossroads we’ve ever walked up to.',
      },
    },
  },
  {
    day: 22,
    chapter: 'forever',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Dreaming ahead to our brand-new year together...',
    microDateIdea: 'Tonight: Each jot down two fun date or weekend dreams for the coming year and swap them!',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'Looking toward the brand-new year just around the corner, what memory, trip, or simple joy are you most excited to share?',
        headlineIdea: 'Dreaming Into Our Next Year Together',
        memorySparks: [
          'Picture the fresh 12 months waiting for the two of you.',
          'Is there a weekend getaway, project, or slower rhythm you’re excited for?',
          'Invite them into an exciting new chapter together!',
        ],
        sentenceStarters: [
          'Looking at the fresh calendar ahead of us, I can’t wait until the two of us...',
          'My favorite dream for us in this coming year is...',
        ],
        sweetExample:
          'Next year let’s steal away for a slow weekend somewhere scenic—morning coffee with zero alarms and another whole roll of memories together.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'What big bucket-list dream do you hope the two of us check off together in our lifetime?',
        headlineIdea: 'A Lifetime Adventure Waiting for Us',
        memorySparks: [
          'Where in the world have you dreamed of standing hand in hand?',
          'Or what dream home, porch, or milestone do you picture?',
          'Dream boldly with your favorite adventure partner!',
        ],
        sentenceStarters: [
          'Someday in our story, I cannot wait to stand right beside you at...',
          'The best part of having a whole lifetime together is knowing we still get to...',
        ],
        sweetExample:
          'Wherever our passport stamps or porch rockers take us over the next thirty years, as long as your hand is in mine, it’s my dream trip.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Why does looking toward the future feel exciting rather than scary when your spouse is beside you?',
        headlineIdea: 'Excited for Every Tomorrow With You',
        memorySparks: [
          'How does knowing you face tomorrow together bring confidence and peace?',
          'What makes growing older together something to celebrate?',
          'Tell them the best is still ahead.',
        ],
        sentenceStarters: [
          'Every new year feels like an adventure worth welcoming because I walk into it with...',
          'Growing older has never scared me once, because it means...',
        ],
        sweetExample:
          'Every passing year just means more inside jokes, deeper roots, and more mornings waking up beside my favorite human.',
      },
    },
  },
  {
    day: 23,
    chapter: 'forever',
    defaultHorizon: 'this_year',
    envelopeWhisperIdea: 'Three unforgettable highlights from our year...',
    microDateIdea: 'Christmas Eve-Eve: Flip back through a few favorite unwrapped notes from earlier this month!',
    options: {
      this_year: {
        horizon: 'this_year',
        prompt: 'Christmas Eve-Eve! Name three specific snapshots from this past year that belong in our forever highlight reel.',
        headlineIdea: 'Our Year’s Forever Highlight Reel',
        memorySparks: [
          'Pick 1) a moment of laughter, 2) a quiet tender moment, and 3) a proud milestone from this year.',
          'Jot a short line for each so this year’s chapter is preserved forever!',
          'Smile at how rich a single year of loving each other is.',
        ],
        sentenceStarters: [
          'Before this year wraps up, here are three snapshots of us I want preserved forever...',
          'If I put together our highlight reel from these past twelve months, it starts with...',
        ],
        sweetExample:
          '1) Laughing in the kitchen in spring. 2) Watching summer twilight side by side. 3) Unwrapping this December with you, one memory at a time.',
      },
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'If someone made a three-minute short film of our entire love story up to tonight, which scenes HAVE to be included?',
        headlineIdea: 'Scenes From the Movie of Us',
        memorySparks: [
          'Pick three iconic scenes across your years together.',
          'From early sparks to standing by the Christmas tree tonight—connect the dots!',
          'Marvel at the story you’ve written.',
        ],
        sentenceStarters: [
          'If our love story played on a movie screen tonight, my favorite three scenes would be...',
          'From chapter one to tonight, the moments that define us most are...',
        ],
        sweetExample:
          'From our nervous first hello, to the day we promised forever, to cozy December nights in our own home—ours is my favorite love story ever told.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Tomorrow is Christmas Eve! What are three things about your spouse’s heart you treasure most right now?',
        headlineIdea: 'Three Things I Treasure Most in You',
        memorySparks: [
          'Name three qualities that make them irreplaceable to you.',
          'Keep it simple, specific, and straight from the heart.',
          'Set the stage for tomorrow’s Christmas Eve finale!',
        ],
        sentenceStarters: [
          'On the night before Christmas Eve, here are three things about you I treasure endlessly...',
          'Above every gift beneath the tree, I am most grateful for...',
        ],
        sweetExample:
          'Your gentle patience, your quick laugh, and the unwavering loyalty you bring to our home—those are my treasures.',
      },
    },
  },
  {
    day: 24,
    chapter: 'forever',
    defaultHorizon: 'our_lifetime',
    envelopeWhisperIdea: 'My Christmas Eve love letter to you...',
    microDateIdea: 'Christmas Eve Climax: Print or save your Keepsake Book together tonight and read it beneath the Christmas tree!',
    options: {
      our_lifetime: {
        horizon: 'our_lifetime',
        prompt: 'Christmas Eve Love Letter: Pour out your heart across your whole love story as your Keepsake Book unlocks tonight!',
        headlineIdea: 'All My Love on Christmas Eve',
        memorySparks: [
          'Tonight all 24 memories bind together into your Christmas Keepsake Book!',
          'Tell your spouse what walking through this year—and this lifetime—with them means to you.',
          'End with a warm Christmas Eve blessing for the two of you.',
        ],
        sentenceStarters: [
          'Merry Christmas Eve, my love. Twenty-four days still isn’t nearly enough to tell you...',
          'As we hold this year’s Keepsake Book in our hands tonight, I want you to know forever...',
        ],
        sweetExample:
          'Merry Christmas Eve, my forever date. Thank you for every laugh from this year and every milestone across our lifetime. Tonight we print another chapter of the best story I’ll ever be part of—ours.',
      },
      this_year: {
        horizon: 'this_year',
        prompt: 'Christmas Eve Finale: Wrap up this year’s chapter with a heartfelt love letter celebrating everything 2026 meant for us.',
        headlineIdea: 'Closing This Year’s Chapter Hand in Hand',
        memorySparks: [
          'Reflect on how grateful you are to end this year wrapped in each other’s arms.',
          'What made this December unforgettable?',
          'Wish them the merriest Christmas Eve!',
        ],
        sentenceStarters: [
          'As Christmas Eve candlelights glow tonight, I’m looking back over our whole year with tears of gratitude...',
          'Thank you for every single day of this year with me, my love...',
        ],
        sweetExample:
          'Standing at Christmas Eve with you tonight, my heart couldn’t be fuller. Thank you for loving me through every season of this year.',
      },
      appreciation: {
        horizon: 'appreciation',
        prompt: 'Underneath every ribbon and ornament, why is your spouse the greatest Christmas gift of your life?',
        headlineIdea: 'You Are Every Christmas Wish Come True',
        memorySparks: [
          'Speak straight from your heart without holding back.',
          'Why does nothing under the tree compare to their love?',
          'Seal your 24th letter with all your affection.',
        ],
        sentenceStarters: [
          'No gift wrapped beneath our tree could ever hold a candle to...',
          'All my love belongs to you tonight and every Christmas ahead...',
        ],
        sweetExample:
          'Every Christmas song talks about wishing for someone to hold close by the fire—and every year, I get to wake up already married to mine.',
      },
    },
  },
];

export function createBlankGiftDraft(year: number): GiftPayload {
  const days: DayEntry[] = TWENTY_FOUR_GUIDES.map((guide) => {
    const defOpt = guide.options[guide.defaultHorizon];
    return {
      day: guide.day,
      chapter: guide.chapter,
      horizon: guide.defaultHorizon,
      prompt: defOpt.prompt,
      headline: '',
      envelopeWhisper: guide.envelopeWhisperIdea,
      story: '',
      memoryDateLabel: '',
      photoJpegDataUrl: undefined,
      photoCaption: '',
      dateNightMicroIdea: guide.microDateIdea,
    };
  });

  return {
    version: 1,
    giftId: `gift-${crypto.randomUUID().slice(0, 8)}`,
    year,
    createdAtIso: new Date().toISOString(),
    senderName: '',
    recipientName: '',
    relationshipRole: 'spouse',
    coupleNickname: '',
    relationshipMilestone: '',
    strictDecemberLock: true,
    days,
    day25: {
      headline: 'Merry Christmas Morning, My Love',
      dedicationLetter: '',
      christmasGiftClueOrPromise: '',
    },
  };
}
