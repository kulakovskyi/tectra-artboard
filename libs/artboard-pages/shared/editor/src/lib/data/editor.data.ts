import { ACCENT_PALETTES, SURFACE_PALETTES } from '@tectra-ng/tokens';
import { EditorAccent, EditorChapter, EditorLayer, EditorTool, EditorToolOption } from '../types/editor.interface';

export const EDITOR_CHAPTERS: readonly EditorChapter[] = [
  {
    id: 'hello',
    index: '01',
    label: 'Hello',
    color: ACCENT_PALETTES.orange[500],
    world: [ACCENT_PALETTES.orange[100], ACCENT_PALETTES.orange[950]],
    draft: { kicker: 'Hello', title: 'Buttons are easy.', lead: '', cards: [], button: '' },
  },
  {
    id: 'build',
    index: '02',
    label: 'Build',
    color: ACCENT_PALETTES.sky[500],
    world: [ACCENT_PALETTES.sky[100], ACCENT_PALETTES.sky[950]],
    draft: {
      kicker: 'Our process',
      title: 'From skeleton to shipped.',
      lead: 'Six cards, ninety components and a kit that fills them in.',
      cards: ['Skeleton', 'Build', 'Ship'],
      button: 'Learn more',
    },
  },
  {
    id: 'taste',
    index: '03',
    label: 'Taste',
    color: ACCENT_PALETTES.lime[500],
    world: [ACCENT_PALETTES.lime[100], ACCENT_PALETTES.lime[950]],
    draft: {
      kicker: 'Principles',
      title: 'One kit, any taste.',
      lead: 'Accent, style and mode, rebuilt from tokens in a frame.',
      cards: ['Tokens', 'Styles', 'Modes'],
      button: 'Learn more',
    },
  },
  {
    id: 'say-hello',
    index: '04',
    label: 'Say hello',
    color: ACCENT_PALETTES.pink[500],
    world: [ACCENT_PALETTES.pink[100], ACCENT_PALETTES.pink[950]],
    draft: {
      kicker: 'Contact',
      title: "Let's build something people won't ignore.",
      lead: 'Install it, read the docs, star it on GitHub.',
      cards: ['Name', 'Email', 'Message'],
      button: 'Send',
    },
  },
];

export const EDITOR_LAYERS: readonly EditorLayer[] = [
  { id: 'hero', label: 'Hero', chapter: 'hello', kind: 'Frame', icon: 'th-large' },
  { id: 'nav', label: 'Nav', chapter: 'hello', kind: 'Group', icon: 'bars', parent: 'hero' },
  {
    id: 'headline',
    label: 'Heading / H1',
    chapter: 'hello',
    kind: 'Text',
    icon: 'pencil',
    parent: 'hero',
    font: 'Big Shoulders · Black · 112 / 86%',
  },
  { id: 'mascot', label: 'Mascot', chapter: 'hello', kind: '3D', icon: 'box', parent: 'hero', states: ['dust', 'flying', 'placed'] },
  {
    id: 'taste-switch',
    label: 'Taste switch',
    chapter: 'hello',
    kind: 'Component',
    icon: 'sliders-h',
    parent: 'hero',
    states: ['off', 'on'],
  },
  { id: 'facts', label: 'Facts', chapter: 'hello', kind: 'Frame', icon: 'th-large' },
  { id: 'ribbon', label: 'Ribbon / Stack', chapter: 'hello', kind: 'Group', icon: 'arrow-right', parent: 'facts' },
  {
    id: 'numerals',
    label: 'Numerals',
    chapter: 'hello',
    kind: 'Text',
    icon: 'hashtag',
    parent: 'facts',
    font: 'Big Shoulders · Black · 96 / 90%',
  },
  {
    id: 'closing-band',
    label: 'Closing band',
    chapter: 'hello',
    kind: 'Text',
    icon: 'pencil',
    parent: 'facts',
    font: 'Big Shoulders · Black · 64 / 92%',
  },
  { id: 'build-intro', label: 'Intro', chapter: 'build', kind: 'Frame', icon: 'th-large' },
  {
    id: 'build-title',
    label: 'Heading',
    chapter: 'build',
    kind: 'Text',
    icon: 'pencil',
    parent: 'build-intro',
    font: 'Big Shoulders · Black · 88 / 88%',
  },
  { id: 'bento', label: 'Running build', chapter: 'build', kind: 'Frame', icon: 'th-large' },
  {
    id: 'sign-in',
    label: 'Card / Sign in',
    chapter: 'build',
    kind: 'Component',
    icon: 'user',
    parent: 'bento',
    states: ['skeleton', 'built'],
  },
  {
    id: 'command',
    label: 'Card / Command',
    chapter: 'build',
    kind: 'Component',
    icon: 'search',
    parent: 'bento',
    states: ['skeleton', 'built'],
  },
  {
    id: 'switches',
    label: 'Card / Switches',
    chapter: 'build',
    kind: 'Component',
    icon: 'sliders-h',
    parent: 'bento',
    states: ['skeleton', 'built'],
  },
  {
    id: 'range',
    label: 'Card / Slider & knob',
    chapter: 'build',
    kind: 'Component',
    icon: 'sliders-v',
    parent: 'bento',
    states: ['skeleton', 'built'],
  },
  { id: 'team', label: 'Card / Team', chapter: 'build', kind: 'Component', icon: 'users', parent: 'bento', states: ['skeleton', 'built'] },
  {
    id: 'progress',
    label: 'Card / Progress',
    chapter: 'build',
    kind: 'Component',
    icon: 'chart-bar',
    parent: 'bento',
    states: ['skeleton', 'built'],
  },
  { id: 'running-total', label: 'Running total', chapter: 'build', kind: 'Frame', icon: 'th-large' },
  { id: 'stickers', label: 'Stickers', chapter: 'taste', kind: 'Group', icon: 'tags' },
  { id: 'theme-panel', label: 'Theme panel', chapter: 'taste', kind: 'Frame', icon: 'palette' },
  { id: 'fan', label: 'Card fan', chapter: 'taste', kind: 'Group', icon: 'clone' },
  { id: 'masthead', label: 'Masthead', chapter: 'say-hello', kind: 'Text', icon: 'pencil', font: 'Georgia · Bold · 11 / 140%' },
  { id: 'front-page', label: 'Front page', chapter: 'say-hello', kind: 'Frame', icon: 'th-large' },
  {
    id: 'closing',
    label: 'Ad / Say hello',
    chapter: 'say-hello',
    kind: 'Component',
    icon: 'megaphone',
    parent: 'front-page',
    font: 'Instrument Serif · Regular · 56 / 100%',
  },
  { id: 'install', label: 'Coupon / Install', chapter: 'say-hello', kind: 'Component', icon: 'code' },
  { id: 'links', label: 'Links / Elsewhere', chapter: 'say-hello', kind: 'Group', icon: 'link' },
];

export const EDITOR_ACCENTS: readonly EditorAccent[] = [
  { value: 'orange', color: ACCENT_PALETTES.orange[500], label: 'Orange' },
  { value: 'rose', color: ACCENT_PALETTES.rose[500], label: 'Rose' },
  { value: 'violet', color: ACCENT_PALETTES.violet[500], label: 'Violet' },
  { value: 'blue', color: ACCENT_PALETTES.blue[500], label: 'Blue' },
  { value: 'emerald', color: ACCENT_PALETTES.emerald[500], label: 'Emerald' },
  { value: 'noir', color: SURFACE_PALETTES.stone[900], label: 'Noir' },
];

export const EDITOR_STYLES = [
  { label: 'Tectra', value: 'tectra' },
  { label: 'Edge', value: 'edge' },
  { label: 'Paper', value: 'paper' },
] as const;

export const EDITOR_MODES = [
  { label: 'Light', value: 'light', icon: 'sun' },
  { label: 'Dark', value: 'dark', icon: 'moon' },
] as const;

export const EDITOR_TOOLS: readonly EditorToolOption[] = [
  { id: 'select', label: 'Select', icon: 'arrow-up-right', key: 'V' },
  { id: 'hand', label: 'Hand', icon: 'arrows-alt', key: 'H' },
  { id: 'pen', label: 'Pen', icon: 'pen-line', key: 'P' },
  { id: 'picker', label: 'Colour picker', icon: 'eye-dropper', key: 'I' },
];

export const EDITOR_ARTBOARD_WIDTH = 1120;

export const EDITOR_PLAY_SPEED = 620;

export const EDITOR_DOCS_URL = 'https://tectra-ng.com';

export const EDITOR_REPOSITORY_URL = 'https://github.com/kulakovskyi/tectra-ng';

export const EDITOR_SELECT_COLOR = ACCENT_PALETTES.blue[500];

export const EDITOR_PEER_COLOR = ACCENT_PALETTES.violet[500];

export const TOOL_GLYPHS: Readonly<Record<EditorTool, string>> = {
  select: 'M4 2.5 19.5 9.2 12.4 11.4 10.2 18.6Z',
  hand: 'M8.5 11V5a1.5 1.5 0 0 1 3 0v5m0-1V3.8a1.5 1.5 0 0 1 3 0V10m0-4.6a1.5 1.5 0 0 1 3 0V12m-9-1.2V8.4a1.5 1.5 0 0 0-3 0v5.1c0 3.9 2.8 6.5 6.5 6.5h.7c3.4 0 5.8-2.6 5.8-6V10.5a1.5 1.5 0 0 0-3 0',
  pen: 'M12 3.5 19.5 11l-5.8 6.2-9 2.3 2.3-9ZM4.7 19.5l5.5-5.5M12.3 11.7a1.6 1.6 0 1 0 0 .01',
  picker: 'm14.5 4.2 1.6-1.6a2 2 0 0 1 2.9 2.9l-1.6 1.6m-2.9-2.9 2.9 2.9M13 5.7l5 5M15.5 8.2 7.1 16.6 4 17.5l.9-3.1 8.4-8.4',
};
