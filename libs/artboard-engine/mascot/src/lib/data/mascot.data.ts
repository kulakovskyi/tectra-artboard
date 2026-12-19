import { MascotColors, MascotPart } from '../types/mascot.interface';

export const MASCOT_MAX_PIXEL_RATIO = 2;

export const MASCOT_DUST_COUNT = 4200;

export const MASCOT_SCATTER_RADIUS = 30;

export const MASCOT_ASSEMBLY_SPREAD = 0.55;

export const MASCOT_BLINK_EVERY = 3.8;

export const MASCOT_BLINK_LENGTH = 0.14;

export const MASCOT_WAVE_EVERY = 6.5;

export const MASCOT_WAVE_LENGTH = 1.8;

export const MASCOT_HOP_LENGTH = 1.1;

export const MASCOT_PIVOTS: Readonly<Record<MascotPart, readonly [number, number] | null>> = {
  body: null,
  eye: null,
  pupil: null,
  mouth: null,
  antenna: [0, 9.5],
  armLeft: [-5.5, 5],
  armRight: [5.5, 5],
  legLeft: [-3.5, 2],
  legRight: [3.5, 2],
};

export const MASCOT_COLOR_TOKENS: Readonly<Record<keyof MascotColors, string>> = {
  body: '--tx-primary-500',
  shade: '--tx-primary-700',
  glow: '--tx-primary-300',
  eye: '--tx-surface-0',
  pupil: '--tx-surface-950',
  dust: '--tx-primary-600',
};

export const MASCOT_CLONES = 3;

export const MASCOT_SPLIT_OFFSETS: readonly (readonly [number, number, number])[] = [
  [0, 0, 0],
  [-17, 2, 0],
  [17, -1, 0],
];
