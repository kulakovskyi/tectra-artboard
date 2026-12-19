import { ProcessPartKind } from '../types/mascot.interface';

export const PROCESS_COLORS = {
  cream: '#efe5cf',
  lime: '#b9f23d',
  orange: '#f0602a',
  dark: '#3b3229',
  grey: '#cfc5b2',
} as const;

export const PROCESS_COUNTS: Readonly<Record<ProcessPartKind, number>> = { slab: 7, ball: 10, pill: 6, ring: 1 };

export const PROCESS_MORPH_SECONDS = 0.85;

export const PROCESS_MAX_PIXEL_RATIO = 2;

export const PROCESS_EXPLODE_SPREAD = 0.4;

export const PROCESS_EXPLODE_SHRINK = 0.2;

export const PROCESS_EXPLODE_CENTER_Y = 1.2;
