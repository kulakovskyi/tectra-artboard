/** Colours of the mascot, as CSS colour strings. */
export interface MascotColors {
  body: string;
  shade: string;
  eye: string;
  pupil: string;
  glow: string;
  dust: string;
}

/** Which part of the mascot a voxel belongs to; parts move on their own. */
export type MascotPart = 'body' | 'eye' | 'pupil' | 'mouth' | 'armLeft' | 'armRight' | 'legLeft' | 'legRight' | 'antenna';

/** Colour slot of a voxel. */
export type MascotTone = 'body' | 'shade' | 'eye' | 'pupil' | 'glow';

/** One cube of the mascot at its home position. */
export interface MascotVoxel {
  x: number;
  y: number;
  z: number;
  part: MascotPart;
  tone: MascotTone;
  size: number;
}

/** What the swarm needs to start. */
export interface MascotSwarmOptions {
  canvas: HTMLCanvasElement;
  colors: MascotColors;
  reducedMotion: boolean;
}

/** Kind of a part of the process model. */
export type ProcessPartKind = 'slab' | 'ball' | 'pill' | 'ring';

/** Where one part of the process model sits in one step. */
export interface ProcessPose {
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  scale: readonly [number, number, number];
  color: string;
}

/** What the process model needs to start. */
export interface ProcessModelOptions {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
}
