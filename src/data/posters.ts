import type {
  GrowthMindsetPair,
  PaperSize,
  PosterCopyData,
  PosterId,
  PresetId,
  ThemeId,
  ThemeOption,
} from '../types/print';

export interface PosterMeta {
  id: PosterId;
  shortTitle: string;
  label: string;
  summary: string;
}

export const POSTER_ORDER: PosterId[] = [
  'i-am',
  'hard-things',
  'growth-chart',
  'mistakes-proof',
  'okay-books',
  'progress-perfection',
];

export const POSTER_META: Record<PosterId, PosterMeta> = {
  'i-am': {
    id: 'i-am',
    shortTitle: 'I Am List',
    label: '1. I Am Affirmations',
    summary: '9 stacked positive self-affirmation lines',
  },
  'hard-things': {
    id: 'hard-things',
    shortTitle: 'Hard Things',
    label: '2. I Can Do Hard Things',
    summary: 'Bold multicolor block display letters',
  },
  'growth-chart': {
    id: 'growth-chart',
    shortTitle: 'Mindset Chart',
    label: '3. Growth Mindset Shift',
    summary: '7 fixed-to-growth reframe comparisons',
  },
  'mistakes-proof': {
    id: 'mistakes-proof',
    shortTitle: 'Mistakes Proof',
    label: '4. Mistakes Are Proof',
    summary: 'Display letters with italic script accents',
  },
  'okay-books': {
    id: 'okay-books',
    shortTitle: 'Book Stack',
    label: '5. It Is Okay To',
    summary: '7 illustrated stacked books with spine quotes',
  },
  'progress-perfection': {
    id: 'progress-perfection',
    shortTitle: 'Progress Over',
    label: '6. Progress Over Perfection',
    summary: 'Statement wall typography with serif bridge',
  },
};

export interface PresetOption {
  id: PresetId;
  name: string;
  tagline: string;
  copy: PosterCopyData;
}

export const PRESET_OPTIONS: PresetOption[] = [
  {
    id: 'classic-classroom',
    name: 'Classic Classroom',
    tagline: 'Timeless school & calm-corner affirmations',
    copy: {
      iAmLines: [
        'I AM KIND',
        'I AM BRAVE',
        'I AM SMART',
        'I AM HELPFUL',
        'I AM GRATEFUL',
        'I AM ENOUGH',
        'I AM STRONG',
        'I AM UNIQUE',
        'I AM LOVED',
      ],
      hardThingsLines: ['I', 'CAN', 'DO', 'HARD', 'THINGS'],
      growthHeading: 'GROWTH MINDSET',
      growthSubtitle: 'SUCCESS BEGINS WITH BELIEVING YOU CAN',
      growthPairs: [
        {
          fixed: "I CAN'T DO THIS",
          growth: 'I AM STILL LEARNING. I WILL KEEP TRYING',
        },
        {
          fixed: 'I AM AFRAID OF MAKING A MISTAKE',
          growth: 'MISTAKES ARE HOW I LEARN & GROW',
        },
        {
          fixed: 'THIS IS TOO HARD',
          growth: 'WITH MORE PRACTICE, IT WILL GET EASIER',
        },
        {
          fixed: 'I GIVE UP',
          growth: 'I WILL TRY A DIFFERENT WAY',
        },
        {
          fixed: "I DON'T KNOW HOW",
          growth: 'I CAN LEARN HOW!',
        },
        {
          fixed: 'I AM NOT GOOD AT THIS',
          growth: 'WHAT CAN I LEARN TO GET BETTER AT THIS',
        },
        {
          fixed: 'THEY ARE BETTER AT IT THAN I AM',
          growth: 'WHAT CAN I LEARN FROM THEM?',
        },
      ],
      mistakesLines: ['MISTAKES', 'are', 'PROOF', 'you are', 'TRYING'],
      okayHeading: 'IT IS OKAY TO',
      okayBooks: [
        'BE YOURSELF',
        'ASK FOR HELP',
        'NOT KNOW IT ALL',
        'MAKE MISTAKES',
        'HAVE HARD DAYS',
        'FEEL YOUR FEELINGS',
        'START OVER AGAIN',
      ],
      progressTop: 'PROGRESS',
      progressMiddle: 'over',
      progressBottom: 'PERFECTION',
    },
  },
  {
    id: 'kids-nursery',
    name: 'Kids & Nursery',
    tagline: 'Warm, gentle encouragement for young learners',
    copy: {
      iAmLines: [
        'I AM LOVED',
        'I AM CURIOUS',
        'I AM GENTLE',
        'I AM BRAVE',
        'I AM CREATIVE',
        'I AM CARING',
        'I AM PLAYFUL',
        'I AM GROWING',
        'I AM SPECIAL',
      ],
      hardThingsLines: ['I', 'TRY', 'NEW', 'THINGS', 'DAILY'],
      growthHeading: 'MY GROWING BRAIN',
      growthSubtitle: 'EVERY TRY HELPS MY BRAIN GROW STRONGER',
      growthPairs: [
        {
          fixed: 'I CANNOT DO IT',
          growth: 'I CANNOT DO IT YET!',
        },
        {
          fixed: 'I MADE A MESS',
          growth: 'MISTAKES HELP ME LEARN NEW SKILLS',
        },
        {
          fixed: 'THIS IS TOO BIG',
          growth: 'I CAN TAKE ONE SMALL STEP AT A TIME',
        },
        {
          fixed: 'I WANT TO STOP',
          growth: 'I CAN TAKE A BREATH AND TRY AGAIN',
        },
        {
          fixed: 'I NEED HELP NOW',
          growth: 'ASKING FOR HELP IS BRAVE AND SMART',
        },
        {
          fixed: 'IT IS NOT PERFECT',
          growth: 'I AM PROUD OF HOW HARD I TRIED',
        },
        {
          fixed: 'I FEEL STUCK',
          growth: 'I CAN TRY A BRAND NEW IDEA',
        },
      ],
      mistakesLines: ['SMALL STEPS', 'every', 'SINGLE DAY', 'help you', 'GROW'],
      okayHeading: 'IT IS OKAY TO',
      okayBooks: [
        'GO SLOWLY',
        'ASK QUESTIONS',
        'TAKE A BREAK',
        'TRY AGAIN',
        'FEEL BIG FEELINGS',
        'LEARN BY PLAY',
        'BE JUST YOU',
      ],
      progressTop: 'KINDNESS',
      progressMiddle: 'and',
      progressBottom: 'COURAGE',
    },
  },
  {
    id: 'teens-study',
    name: 'Teens & Study Space',
    tagline: 'Focused resilience for study desks & lockers',
    copy: {
      iAmLines: [
        'I AM CAPABLE',
        'I AM FOCUSED',
        'I AM RESILIENT',
        'I AM WORTHY',
        'I AM CURIOUS',
        'I AM PATIENT',
        'I AM HONEST',
        'I AM DRIVEN',
        'I AM ENOUGH',
      ],
      hardThingsLines: ['KEEP', 'SHOWING', 'UP', 'EVERY', 'DAY'],
      growthHeading: 'GROWTH MINDSET',
      growthSubtitle: 'EFFORT AND STRATEGY BUILD REAL MASTERY',
      growthPairs: [
        {
          fixed: 'I AM BAD AT THIS SUBJECT',
          growth: 'I HAVE NOT MASTERED THIS TOPIC YET',
        },
        {
          fixed: 'I FAILED THAT QUIZ',
          growth: 'FEEDBACK SHOWS ME WHAT TO REVIEW NEXT',
        },
        {
          fixed: 'THIS PROBLEM IS IMPOSSIBLE',
          growth: 'I CAN BREAK THIS INTO SMALLER PARTS',
        },
        {
          fixed: 'EVERYONE GETS IT BUT ME',
          growth: 'EVERYONE LEARNS AT THEIR OWN PACE',
        },
        {
          fixed: 'I HATE BEING WRONG',
          growth: 'CHALLENGES STRETCH MY THINKING',
        },
        {
          fixed: 'MY PLAN DID NOT WORK',
          growth: 'I CAN ADJUST MY STUDY STRATEGY',
        },
        {
          fixed: 'IT TAKES TOO LONG',
          growth: 'CONSISTENT PRACTICE COMPOUNDS OVER TIME',
        },
      ],
      mistakesLines: ['EFFORT', 'is', 'THE PATH', 'to real', 'MASTERY'],
      okayHeading: 'IT IS OKAY TO',
      okayBooks: [
        'NOT KNOW YET',
        'ASK IN CLASS',
        'REWRITE DRAFTS',
        'REST YOUR MIND',
        'OUTGROW HABITS',
        'TAKE YOUR TIME',
        'START FRESH',
      ],
      progressTop: 'DISCIPLINE',
      progressMiddle: 'builds',
      progressBottom: 'CONFIDENCE',
    },
  },
  {
    id: 'home-office',
    name: 'Home Office & Studio',
    tagline: 'Grounded mantras for deep work & creative flow',
    copy: {
      iAmLines: [
        'I AM PRESENT',
        'I AM STEADY',
        'I AM RESOURCEFUL',
        'I AM CREATIVE',
        'I AM GROUNDED',
        'I AM CLEAR',
        'I AM ADAPTABLE',
        'I AM GRATEFUL',
        'I AM CAPABLE',
      ],
      hardThingsLines: ['DONE', 'IS', 'BETTER', 'THAN', 'PERFECT'],
      growthHeading: 'GROWTH MINDSET',
      growthSubtitle: 'CLARITY COMES THROUGH THOUGHTFUL ACTION',
      growthPairs: [
        {
          fixed: 'IT HAS TO BE FLAWLESS',
          growth: 'SHIPPING AND ITERATING BUILDS QUALITY',
        },
        {
          fixed: 'I MISSED THE MARK',
          growth: 'EVERY SETBACK SHARPENS MY JUDGMENT',
        },
        {
          fixed: 'THIS SCOPE IS OVERWHELMING',
          growth: 'I WILL COMPLETE THE NEXT CLEAR STEP',
        },
        {
          fixed: 'I DO NOT HAVE THE ANSWER',
          growth: 'I CAN RESEARCH, ASK, AND EXPERIMENT',
        },
        {
          fixed: 'CRITIQUE FEELS PERSONAL',
          growth: 'CONSTRUCTIVE INPUT ELEVATES THE WORK',
        },
        {
          fixed: 'OTHERS ARE FURTHER AHEAD',
          growth: 'THEIR CRAFT CAN INSPIRE MY NEXT LEAP',
        },
        {
          fixed: 'I HAVE NO MOMENTUM',
          growth: 'TEN FOCUSED MINUTES CHANGES EVERYTHING',
        },
      ],
      mistakesLines: ['CLARITY', 'follows', 'COURAGE', 'and steady', 'ACTION'],
      okayHeading: 'IT IS OKAY TO',
      okayBooks: [
        'SET BOUNDARIES',
        'PAUSE & BREATHE',
        'CHANGE DIRECTION',
        'ASK FOR SUPPORT',
        'LEARN OUT LOUD',
        'PROTECT DEEP WORK',
        'BEGIN AGAIN',
      ],
      progressTop: 'PROGRESS',
      progressMiddle: 'over',
      progressBottom: 'PERFECTION',
    },
  },
];

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white line art for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#71717A]'],
  },
  {
    id: 'vintage-boho',
    name: 'Vintage Boho',
    description: 'Archival book-page backdrop & muted earthy rainbow',
    isPro: true,
    swatchClasses: ['bg-[#F6EFE4]', 'bg-[#C8765E]', 'bg-[#708469]'],
  },
  {
    id: 'soft-morandi',
    name: 'Soft Morandi',
    description: 'Alabaster paper with calm desaturated studio hues',
    isPro: true,
    swatchClasses: ['bg-[#FAF8F5]', 'bg-[#738A9B]', 'bg-[#C48F8B]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy Serif',
    description: 'Double-rule navy border with brass & editorial serif',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#A6864B]'],
  },
];

export interface BookColorSpec {
  spineFill: string;
  topFill: string;
  textFill: string;
  stroke: string;
  pageFill: string;
  pageLine: string;
}

export interface PosterThemePalette {
  id: ThemeId;
  pageFill: string;
  useBookPageBg: boolean;
  bookPageInk: string;
  bookPageRule: string;
  outerFrameStroke: string | null;
  outerFrameWidth: number;
  innerFrameStroke: string | null;
  cornerAccent: string | null;
  headingFill: string;
  subtitleFill: string;
  scriptFill: string;
  mutedFill: string;
  arrowStroke: string;
  accentCycle: string[];
  fixedBoxFill: string;
  fixedBoxStroke: string;
  fixedBoxText: string;
  growthBoxFills: string[];
  growthBoxStroke: string | null;
  growthBoxText: string;
  bookSpecs: BookColorSpec[];
  displayFont: string;
  bodyFont: string;
  scriptFont: string;
  metaFont: string;
  outlineMode: boolean;
}

export const THEME_PALETTES: Record<ThemeId, PosterThemePalette> = {
  'ink-saver': {
    id: 'ink-saver',
    pageFill: '#FFFFFF',
    useBookPageBg: false,
    bookPageInk: '#E5E7EB',
    bookPageRule: '#D1D5DB',
    outerFrameStroke: '#18181B',
    outerFrameWidth: 0.9,
    innerFrameStroke: null,
    cornerAccent: null,
    headingFill: '#111111',
    subtitleFill: '#3F3F46',
    scriptFill: '#18181B',
    mutedFill: '#666666',
    arrowStroke: '#18181B',
    accentCycle: [
      '#111111',
      '#333333',
      '#111111',
      '#444444',
      '#111111',
      '#2E2E2E',
      '#111111',
      '#3F3F46',
      '#111111',
    ],
    fixedBoxFill: '#FFFFFF',
    fixedBoxStroke: '#27272A',
    fixedBoxText: '#18181B',
    growthBoxFills: [
      '#F4F4F5',
      '#F4F4F5',
      '#F4F4F5',
      '#F4F4F5',
      '#F4F4F5',
      '#F4F4F5',
      '#F4F4F5',
    ],
    growthBoxStroke: '#111111',
    growthBoxText: '#111111',
    bookSpecs: Array.from({ length: 7 }, () => ({
      spineFill: '#FFFFFF',
      topFill: '#F4F4F5',
      textFill: '#111111',
      stroke: '#18181B',
      pageFill: '#FFFFFF',
      pageLine: '#71717A',
    })),
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    scriptFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
    outlineMode: true,
  },
  'vintage-boho': {
    id: 'vintage-boho',
    pageFill: '#F6EFE4',
    useBookPageBg: true,
    bookPageInk: '#E7DCC9',
    bookPageRule: '#DDD0BA',
    outerFrameStroke: null,
    outerFrameWidth: 0,
    innerFrameStroke: null,
    cornerAccent: null,
    headingFill: '#24201C',
    subtitleFill: '#2D2722',
    scriptFill: '#1E1B18',
    mutedFill: '#7A6C5D',
    arrowStroke: '#2D2722',
    accentCycle: [
      '#C8765E',
      '#5C7894',
      '#708469',
      '#8B6D83',
      '#D4A14C',
      '#C9735B',
      '#5E8382',
      '#B86F48',
      '#7E7266',
    ],
    fixedBoxFill: '#D9CEBC',
    fixedBoxStroke: '#CFC2AE',
    fixedBoxText: '#26211C',
    growthBoxFills: [
      '#A6B59E',
      '#8BA6BD',
      '#A890A4',
      '#DB9C96',
      '#D8987D',
      '#DC9E58',
      '#E8C46A',
    ],
    growthBoxStroke: null,
    growthBoxText: '#241F1A',
    bookSpecs: [
      {
        spineFill: '#D8928C',
        topFill: '#E5AAA4',
        textFill: '#FDF9F3',
        stroke: '#B36F69',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#8E6B87',
        topFill: '#A3819C',
        textFill: '#FDF9F3',
        stroke: '#6E4E68',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#C8684A',
        topFill: '#DA8064',
        textFill: '#FDF9F3',
        stroke: '#A14E34',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#D8A049',
        topFill: '#E6B566',
        textFill: '#FDF9F3',
        stroke: '#B27E2E',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#819576',
        topFill: '#98AC8D',
        textFill: '#FDF9F3',
        stroke: '#627557',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#74969A',
        topFill: '#8CADB1',
        textFill: '#FDF9F3',
        stroke: '#557579',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
      {
        spineFill: '#5B7293',
        topFill: '#738AA9',
        textFill: '#FDF9F3',
        stroke: '#425674',
        pageFill: '#F7EFE2',
        pageLine: '#CBBBA6',
      },
    ],
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    scriptFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    outlineMode: false,
  },
  'soft-morandi': {
    id: 'soft-morandi',
    pageFill: '#FAF8F5',
    useBookPageBg: false,
    bookPageInk: '#EAE4DC',
    bookPageRule: '#DDD6CC',
    outerFrameStroke: '#E2DBD2',
    outerFrameWidth: 1,
    innerFrameStroke: null,
    cornerAccent: null,
    headingFill: '#33302E',
    subtitleFill: '#5C5753',
    scriptFill: '#3A3532',
    mutedFill: '#857D76',
    arrowStroke: '#57524D',
    accentCycle: [
      '#C48F8B',
      '#738A9B',
      '#7B9483',
      '#94849A',
      '#C9A776',
      '#B87E6C',
      '#6E8D8E',
      '#9D8B7E',
      '#A8808C',
    ],
    fixedBoxFill: '#EDE8E1',
    fixedBoxStroke: '#E0D9CF',
    fixedBoxText: '#3A3633',
    growthBoxFills: [
      '#B5C5B9',
      '#A6B8C6',
      '#BCB0C1',
      '#DAB9B6',
      '#D6B2A4',
      '#DFC69E',
      '#B2C5C6',
    ],
    growthBoxStroke: null,
    growthBoxText: '#2C2926',
    bookSpecs: [
      {
        spineFill: '#CFA39F',
        topFill: '#DDB8B4',
        textFill: '#FFFFFF',
        stroke: '#AE817D',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#9B8DA1',
        topFill: '#B0A3B5',
        textFill: '#FFFFFF',
        stroke: '#7D6F83',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#C28C7B',
        topFill: '#D2A293',
        textFill: '#FFFFFF',
        stroke: '#A06D5D',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#CEB083',
        topFill: '#DCC39B',
        textFill: '#FFFFFF',
        stroke: '#AC8E61',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#8BA293',
        topFill: '#A1B6A8',
        textFill: '#FFFFFF',
        stroke: '#6D8475',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#819CA0',
        topFill: '#97B0B4',
        textFill: '#FFFFFF',
        stroke: '#647E82',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
      {
        spineFill: '#788EA0',
        topFill: '#8FA3B3',
        textFill: '#FFFFFF',
        stroke: '#5C7284',
        pageFill: '#FAF7F2',
        pageLine: '#D3C9BD',
      },
    ],
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    scriptFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    outlineMode: false,
  },
  'classic-navy': {
    id: 'classic-navy',
    pageFill: '#FFFFFF',
    useBookPageBg: false,
    bookPageInk: '#E2E8F0',
    bookPageRule: '#CBD5E1',
    outerFrameStroke: '#1B365D',
    outerFrameWidth: 1.5,
    innerFrameStroke: '#1B365D',
    cornerAccent: '#A6864B',
    headingFill: '#1B365D',
    subtitleFill: '#475D7A',
    scriptFill: '#A6864B',
    mutedFill: '#647791',
    arrowStroke: '#A6864B',
    accentCycle: [
      '#1B365D',
      '#32527B',
      '#9E7D44',
      '#24436C',
      '#4E6A8C',
      '#8D6F3A',
      '#1B365D',
      '#3B5A82',
      '#7C6235',
    ],
    fixedBoxFill: '#F4F6F9',
    fixedBoxStroke: '#CBD5E1',
    fixedBoxText: '#334155',
    growthBoxFills: [
      '#1B365D',
      '#284873',
      '#1F3D66',
      '#315482',
      '#1B365D',
      '#294A76',
      '#1F3D66',
    ],
    growthBoxStroke: null,
    growthBoxText: '#FFFFFF',
    bookSpecs: [
      {
        spineFill: '#1B365D',
        topFill: '#2C4A76',
        textFill: '#FFFFFF',
        stroke: '#112440',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#33527A',
        topFill: '#476891',
        textFill: '#FFFFFF',
        stroke: '#233B5B',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#9B7D45',
        topFill: '#B1935A',
        textFill: '#FFFFFF',
        stroke: '#7B6131',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#244269',
        topFill: '#375882',
        textFill: '#FFFFFF',
        stroke: '#172E4B',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#4E698A',
        topFill: '#6480A1',
        textFill: '#FFFFFF',
        stroke: '#3A516E',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#8B6F3C',
        topFill: '#A28551',
        textFill: '#FFFFFF',
        stroke: '#6D552A',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
      {
        spineFill: '#1B365D',
        topFill: '#2C4A76',
        textFill: '#FFFFFF',
        stroke: '#112440',
        pageFill: '#FBF9F5',
        pageLine: '#C9BFA9',
      },
    ],
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    scriptFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
    outlineMode: false,
  },
};

export interface PosterFormState extends Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
  presetId: PresetId;
  enabledPosters: Record<PosterId, boolean>;
  attribution: string;
  copy: PosterCopyData;
}

export function cloneCopyData(source: PosterCopyData): PosterCopyData {
  return {
    iAmLines: [...source.iAmLines],
    hardThingsLines: [...source.hardThingsLines],
    growthHeading: source.growthHeading,
    growthSubtitle: source.growthSubtitle,
    growthPairs: source.growthPairs.map((pair) => ({ ...pair })),
    mistakesLines: [...source.mistakesLines] as [string, string, string, string, string],
    okayHeading: source.okayHeading,
    okayBooks: [...source.okayBooks],
    progressTop: source.progressTop,
    progressMiddle: source.progressMiddle,
    progressBottom: source.progressBottom,
  };
}

export const DEFAULT_ENABLED_POSTERS: Record<PosterId, boolean> = {
  'i-am': true,
  'hard-things': true,
  'growth-chart': true,
  'mistakes-proof': true,
  'okay-books': true,
  'progress-perfection': true,
};

export const DEFAULT_FORM_STATE: PosterFormState = {
  paperSize: 'letter',
  themeId: 'ink-saver',
  presetId: 'classic-classroom',
  enabledPosters: { ...DEFAULT_ENABLED_POSTERS },
  attribution: '',
  copy: cloneCopyData(PRESET_OPTIONS[0].copy),
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((t) => t.id));
const VALID_PRESET_IDS = new Set<PresetId>(PRESET_OPTIONS.map((p) => p.id));

function sanitizeString(value: unknown, fallback: string, maxLen: number): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : fallback;
}

function sanitizeStringArray(
  value: unknown,
  fallback: string[],
  maxLen: number
): string[] {
  if (!Array.isArray(value)) {
    return [...fallback];
  }
  return fallback.map((def, idx) => sanitizeString(value[idx], def, maxLen));
}

function sanitizeGrowthPairs(
  value: unknown,
  fallback: GrowthMindsetPair[]
): GrowthMindsetPair[] {
  if (!Array.isArray(value)) {
    return fallback.map((pair) => ({ ...pair }));
  }
  return fallback.map((def, idx) => {
    const item = value[idx];
    if (!item || typeof item !== 'object') {
      return { ...def };
    }
    const record = item as Record<string, unknown>;
    return {
      fixed: sanitizeString(record.fixed, def.fixed, 44),
      growth: sanitizeString(record.growth, def.growth, 48),
    };
  });
}

export function sanitizePosterFormState(
  raw: Record<string, unknown>,
  defaults: PosterFormState
): PosterFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  const presetId: PresetId =
    typeof raw.presetId === 'string' && VALID_PRESET_IDS.has(raw.presetId as PresetId)
      ? (raw.presetId as PresetId)
      : defaults.presetId;

  const rawEnabled =
    raw.enabledPosters && typeof raw.enabledPosters === 'object'
      ? (raw.enabledPosters as Record<string, unknown>)
      : {};

  const enabledPosters: Record<PosterId, boolean> = {
    'i-am': typeof rawEnabled['i-am'] === 'boolean' ? rawEnabled['i-am'] : true,
    'hard-things':
      typeof rawEnabled['hard-things'] === 'boolean' ? rawEnabled['hard-things'] : true,
    'growth-chart':
      typeof rawEnabled['growth-chart'] === 'boolean' ? rawEnabled['growth-chart'] : true,
    'mistakes-proof':
      typeof rawEnabled['mistakes-proof'] === 'boolean'
        ? rawEnabled['mistakes-proof']
        : true,
    'okay-books':
      typeof rawEnabled['okay-books'] === 'boolean' ? rawEnabled['okay-books'] : true,
    'progress-perfection':
      typeof rawEnabled['progress-perfection'] === 'boolean'
        ? rawEnabled['progress-perfection']
        : true,
  };

  // Guarantee at least one poster is always enabled
  const hasAnyEnabled = POSTER_ORDER.some((id) => enabledPosters[id]);
  if (!hasAnyEnabled) {
    enabledPosters['i-am'] = true;
  }

  const attribution = sanitizeString(raw.attribution, defaults.attribution, 48);

  const rawCopy =
    raw.copy && typeof raw.copy === 'object'
      ? (raw.copy as Record<string, unknown>)
      : {};

  const defCopy = defaults.copy;
  const rawMistakes = sanitizeStringArray(rawCopy.mistakesLines, [...defCopy.mistakesLines], 24);

  const copy: PosterCopyData = {
    iAmLines: sanitizeStringArray(rawCopy.iAmLines, defCopy.iAmLines, 28),
    hardThingsLines: sanitizeStringArray(
      rawCopy.hardThingsLines,
      defCopy.hardThingsLines,
      14
    ),
    growthHeading: sanitizeString(rawCopy.growthHeading, defCopy.growthHeading, 26),
    growthSubtitle: sanitizeString(rawCopy.growthSubtitle, defCopy.growthSubtitle, 56),
    growthPairs: sanitizeGrowthPairs(rawCopy.growthPairs, defCopy.growthPairs),
    mistakesLines: [
      rawMistakes[0],
      rawMistakes[1],
      rawMistakes[2],
      rawMistakes[3],
      rawMistakes[4],
    ],
    okayHeading: sanitizeString(rawCopy.okayHeading, defCopy.okayHeading, 26),
    okayBooks: sanitizeStringArray(rawCopy.okayBooks, defCopy.okayBooks, 26),
    progressTop: sanitizeString(rawCopy.progressTop, defCopy.progressTop, 18),
    progressMiddle: sanitizeString(rawCopy.progressMiddle, defCopy.progressMiddle, 18),
    progressBottom: sanitizeString(rawCopy.progressBottom, defCopy.progressBottom, 18),
  };

  return {
    paperSize,
    themeId,
    presetId,
    enabledPosters,
    attribution,
    copy,
  };
}
