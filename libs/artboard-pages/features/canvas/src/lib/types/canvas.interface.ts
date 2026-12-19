/** A big number with its caption. */
export interface CanvasFact {
  value: number;
  suffix: string;
  label: string;
}

/** A teammate shown in the team card. */
export interface CanvasPerson {
  name: string;
  tone: 'blue' | 'green' | 'sky' | 'orange' | 'purple';
}

/** One letter of a split heading, with its index across the whole heading. */
export interface SplitChar {
  char: string;
  index: number;
}

/** A word of a split heading. */
export interface SplitWord {
  chars: SplitChar[];
}

/** A line of a split heading. */
export interface SplitLine {
  words: SplitWord[];
}

/** A card of the fan in the Taste scene. */
export interface FanCard {
  id: string;
  title: string;
}

/** A sticker that flies in and lands in its slot on a sticker board. */
export interface Sticker {
  id: string;
  shape: 'card' | 'pill';
  title: string;
  big?: string;
  sub?: string;
  badge?: string;
  fill: string;
  ink: string;
  col: number;
  row: number;
  rotate: number;
  from: readonly [number, number];
}

/** Where a sticker was dragged to, in pixels from its slot. */
export interface StickerOffset {
  x: number;
  y: number;
}

/** A small classified ad in a column of the newspaper. */
export interface NewsItem {
  lead: string;
  text: string;
}

/** A link that walks out of its slot on little legs. */
export interface WalkingLink {
  id: string;
  label: string;
  href: string;
}

/** A family of components shown on one slide of the carousel. */
export interface FamilySlide {
  id: 'forms' | 'data' | 'feedback' | 'motion';
  name: string;
  title: string;
  text: string;
  count: string;
  includes: string;
  tint: string;
}

/** A principle card of the stack in the Taste scene. */
export interface Principle {
  title: string;
  text: string;
  fill: string;
  ink: string;
  rotate: number;
}

/** What the companion mascot is doing right now. */
export type CompanionMood = 'idle' | 'charging' | 'flying' | 'rolling' | 'splitting' | 'popped' | 'finale';

/** One step of the process section. */
export interface ProcessStep {
  label: string;
  word: string;
  tagline: string;
  text: string;
  tags: readonly string[];
  ghost: string;
}
