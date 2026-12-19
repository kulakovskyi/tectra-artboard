import { ACCENT_PALETTES, SURFACE_PALETTES } from '@tectra-ng/tokens';
import {
  CanvasFact,
  CanvasPerson,
  FamilySlide,
  FanCard,
  NewsItem,
  Principle,
  ProcessStep,
  Sticker,
  WalkingLink,
} from '../types/canvas.interface';

export const CANVAS_FACTS: readonly CanvasFact[] = [
  { value: 90, suffix: '+', label: 'Components, blocks and charts' },
  { value: 3, suffix: '', label: 'Styles, each light and dark' },
  { value: 22, suffix: '', label: 'Angular, zoneless, signals' },
];

export const CANVAS_RIBBON_TOP = ['Signals', 'Zoneless', 'Server rendering', 'Accessible', 'Themeable', 'Own icons'];

export const CANVAS_RIBBON_BOTTOM = ['From an empty app to a product people use.'];

export const CANVAS_PERIODS = ['Day', 'Week', 'Month'];

export const CANVAS_TEAM: readonly CanvasPerson[] = [
  { name: 'Ada Brook', tone: 'orange' },
  { name: 'Mo Sato', tone: 'purple' },
  { name: 'Ivy Chen', tone: 'green' },
  { name: 'Leo Hart', tone: 'sky' },
  { name: 'Noa Grey', tone: 'blue' },
];

export const CANVAS_SKILLS = ['Design', 'Angular', 'Motion', 'A11y'];

export const CANVAS_COMMANDS = ['Date picker', 'Data table', 'Toast'];

export const CANVAS_INSTALL = 'npm i tectra-ng';

export const CANVAS_FAN: readonly FanCard[] = [
  { id: 'orders', title: 'Orders' },
  { id: 'profile', title: 'Profile' },
  { id: 'chat', title: 'Inbox' },
];

export const MASCOT_STATE_ASSEMBLY: Readonly<Record<string, number>> = { dust: 0, flying: 0.5, placed: 1 };

export const BUILD_STICKERS: readonly Sticker[] = [
  {
    id: 'components',
    shape: 'card',
    big: '90',
    title: 'Components',
    sub: 'and every one themable',
    badge: 'UI',
    fill: '#ffffff',
    ink: SURFACE_PALETTES.stone[900],
    col: 0,
    row: 0,
    rotate: -3,
    from: [-60, -140],
  },
  {
    id: 'signals',
    shape: 'card',
    big: 'Signals',
    title: 'all the way down',
    sub: 'zoneless, OnPush',
    badge: 'v22',
    fill: ACCENT_PALETTES.emerald[300],
    ink: SURFACE_PALETTES.stone[950],
    col: 1,
    row: 0,
    rotate: 2,
    from: [10, -160],
  },
  {
    id: 'styles',
    shape: 'card',
    big: '3',
    title: 'Styles',
    sub: 'Tectra, Edge, Paper',
    badge: 'dark',
    fill: ACCENT_PALETTES.violet[300],
    ink: SURFACE_PALETTES.stone[950],
    col: 2,
    row: 0,
    rotate: -2,
    from: [80, -150],
  },
  {
    id: 'a11y',
    shape: 'card',
    big: 'A11y',
    title: 'Keyboard first',
    sub: 'axe clean, light and dark',
    badge: 'AA',
    fill: ACCENT_PALETTES.blue[500],
    ink: '#ffffff',
    col: 0,
    row: 1,
    rotate: -6,
    from: [-140, 60],
  },
  {
    id: 'icons',
    shape: 'card',
    big: 'Icons',
    title: 'Our own set',
    sub: 'plus brands and flags',
    badge: 'svg',
    fill: ACCENT_PALETTES.amber[100],
    ink: SURFACE_PALETTES.stone[950],
    col: 3,
    row: 0,
    rotate: -4,
    from: [160, -40],
  },
  {
    id: 'mit',
    shape: 'card',
    big: 'MIT',
    title: 'Free forever',
    sub: 'open source on GitHub',
    badge: '♥',
    fill: ACCENT_PALETTES.orange[500],
    ink: '#ffffff',
    col: 2,
    row: 1,
    rotate: 5,
    from: [120, 120],
  },
];

export const TASTE_STICKERS: readonly Sticker[] = [
  {
    id: 'tokens',
    shape: 'pill',
    title: 'Tokens',
    fill: ACCENT_PALETTES.lime[400],
    ink: SURFACE_PALETTES.stone[950],
    col: 1,
    row: 0,
    rotate: -6,
    from: [120, -160],
  },
  {
    id: 'themes',
    shape: 'pill',
    title: 'Themes',
    fill: SURFACE_PALETTES.stone[100],
    ink: SURFACE_PALETTES.stone[950],
    col: 0,
    row: 1,
    rotate: -4,
    from: [-160, 80],
  },
  {
    id: 'dark',
    shape: 'pill',
    title: 'Dark mode',
    fill: SURFACE_PALETTES.stone[950],
    ink: SURFACE_PALETTES.stone[50],
    col: 1,
    row: 1,
    rotate: -3,
    from: [180, 60],
  },
  {
    id: 'taste',
    shape: 'pill',
    title: 'Taste',
    fill: ACCENT_PALETTES.lime[400],
    ink: SURFACE_PALETTES.stone[950],
    col: 0,
    row: 2,
    rotate: 4,
    from: [-120, 140],
  },
];

export const NEWS_WANTED: readonly NewsItem[] = [
  {
    lead: 'For hire.',
    text: 'One (1) UI kit for Angular. Ninety-odd components, blocks and charts. Starts at an empty app, ends at a product people use. Enquire at the docs.',
  },
  {
    lead: 'References.',
    text: 'Signals, zoneless change detection, server rendering, hydration. Axe clean in light and dark. See page 02.',
  },
  { lead: 'Languages.', text: 'English and Ukrainian spoken, more on request. Speaks fluent design tokens.' },
];

export const NEWS_NOTICES: readonly NewsItem[] = [
  { lead: 'Lessons.', text: 'Docs taught properly at tectra-ng.com. Every component with live examples and a keyboard map.' },
  { lead: 'Machinery.', text: 'Rich text and code editors, charts without a chart library, QR codes, flags and own icons.' },
  { lead: 'Lost & found.', text: 'LOST: one voxel mascot, last seen turning into dust on page 01. Answers to a click. No reward.' },
];

export const NEWS_LINKS: readonly WalkingLink[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/kulakovskyi/tectra-ng' },
  { id: 'docs', label: 'Docs', href: 'https://tectra-ng.com' },
];

export const NEWS_DATE = 'Saturday, December 19, 2026';

export const FAMILY_SLIDES: readonly FamilySlide[] = [
  {
    id: 'forms',
    name: 'Forms',
    title: 'Forms',
    text: 'Inputs that know their form control, masks, OTP, dates, colours and a password meter. Every field has a placeholder, a label and an error that sits right under it.',
    count: '28',
    includes: 'Input, Select, Date picker, OTP',
    tint: ACCENT_PALETTES.amber[100],
  },
  {
    id: 'data',
    name: 'Data',
    title: 'Data',
    text: 'Tables with sorting and virtual scroll, tree tables, data views, sparklines and stat tiles — the dashboards people actually open every morning.',
    count: '19',
    includes: 'Table, Tree, Sparkline, Stat tiles',
    tint: ACCENT_PALETTES.sky[100],
  },
  {
    id: 'feedback',
    name: 'Feedback',
    title: 'Feedback',
    text: 'Toasts, messages, progress bars, spinners and confirm dialogs. Polite in tone, quick to read, never in the way.',
    count: '14',
    includes: 'Toast, Message, Progress, Confirm',
    tint: ACCENT_PALETTES.rose[100],
  },
  {
    id: 'motion',
    name: 'Motion',
    title: 'Motion',
    text: 'A mascot with moods, confetti, hover effects and transitions that respect reduced motion. Taste lives in the small moves.',
    count: '9',
    includes: 'Mascot, Confetti, Hover effect',
    tint: ACCENT_PALETTES.lime[100],
  },
];

export const PRINCIPLES: readonly Principle[] = [
  {
    title: 'Tokens before pixels.',
    text: 'Every colour, radius and shadow is a token first.',
    fill: '#2a241d',
    ink: '#f5f0e6',
    rotate: -3,
  },
  { title: 'One source, every theme.', text: 'Light, dark and three styles from one preset.', fill: '#3a3128', ink: '#f5f0e6', rotate: 2 },
  { title: 'Quiet by default.', text: 'Components that never shout over your product.', fill: '#bef264', ink: '#1c1712', rotate: -1.5 },
];

export const COMPANION_SPLIT_TINTS: readonly string[] = [ACCENT_PALETTES.lime[400], ACCENT_PALETTES.sky[400], ACCENT_PALETTES.pink[400]];

export const COMPANION_CANVAS_SIZE = 420;

export const BACK_TO_WORK_TITLE = 'Okay. Back to work?';

export const COMPANION_PAGE_ACCENTS = ['orange', 'sky', 'lime', 'pink'] as const;

export const PROCESS_STEPS_COPY: readonly ProcessStep[] = [
  {
    label: 'Tokens',
    word: 'Tokens.',
    tagline: 'Colour first.',
    text: 'Every colour, radius, shadow and step of type is a token before it is a pixel. Change one, and the whole kit follows.',
    tags: ['Palettes', 'Radius', 'Type scale'],
    ghost: 'Tokens',
  },
  {
    label: 'Parts',
    word: 'Parts.',
    tagline: 'Ninety of them.',
    text: 'Buttons, fields, switches, tables and charts — small parts with one API, built on signals and ready for forms.',
    tags: ['Signals', 'Forms', 'A11y'],
    ghost: 'Parts',
  },
  {
    label: 'Blocks',
    word: 'Blocks.',
    tagline: 'Bigger pieces.',
    text: 'Parts stack into blocks: page headers, filters, kanban, wizards. A screen in an afternoon instead of a week.',
    tags: ['Layouts', 'Kanban', 'Wizard'],
    ghost: 'Blocks',
  },
  {
    label: 'Themes',
    word: 'Themes.',
    tagline: 'Any taste.',
    text: 'Three styles, light and dark, six accents — swapped at runtime, with no reload and no rebuild.',
    tags: ['Tectra', 'Edge', 'Paper'],
    ghost: 'Themes',
  },
  {
    label: 'Ship',
    word: 'Ship.',
    tagline: 'A product people use.',
    text: 'Server rendering, hydration and small bundles. What you built on Monday is in front of people on Friday.',
    tags: ['SSR', 'Hydration', 'MIT'],
    ghost: 'Ship',
  },
];

export const PROCESS_HINT = 'Press and hold the model to take it apart';

export const PROCESS_STEP_DWELL_MS = 1250;
