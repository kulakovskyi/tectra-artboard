import { PROCESS_COLORS as C, PROCESS_COUNTS } from '../data/process.data';
import { ProcessPartKind, ProcessPose } from '../types/mascot.interface';

type Poses = Record<ProcessPartKind, ProcessPose[]>;
type Vec = [number, number, number];

const FLOOR = -0.14;

const pose = (position: Vec, scale: Vec, color: string, rotation: Vec = [0, 0, 0]): ProcessPose => ({ position, rotation, scale, color });

const hidden = (): ProcessPose => pose([0, 0, 0], [0, 0, 0], C.cream);

const BASE = pose([0, -0.3, 0], [10, 0.32, 6.4], C.dark);

function fill(kind: ProcessPartKind, used: ProcessPose[]): ProcessPose[] {
  return Array.from({ length: PROCESS_COUNTS[kind] }, (_, index) => used[index] ?? hidden());
}

function onFace(center: Vec, turn: number, depth: number, local: [number, number]): Vec {
  return [
    center[0] + Math.cos(turn) * local[0] + Math.sin(turn) * depth,
    center[1] + local[1],
    center[2] - Math.sin(turn) * local[0] + Math.cos(turn) * depth,
  ];
}

function lying(x: number, z: number, length: number, thickness: number, color: string): ProcessPose {
  return pose([x, FLOOR + thickness / 2, z], [thickness, length / 2, thickness], color, [0, 0, Math.PI / 2]);
}

function ball(x: number, z: number, size: number, color: string, lift = 0): ProcessPose {
  return pose([x, FLOOR + size / 2 + lift, z], [size, size, size], color);
}

function tokens(): Poses {
  const swatches = [C.lime, C.cream, C.orange, C.grey, C.lime];
  return {
    slab: fill('slab', [BASE, ...swatches.map((color, i) => pose([-3.6 + i * 1.8, FLOOR + 0.2, 1.7], [1.4, 0.4, 1.4], color))]),
    ball: fill(
      'ball',
      Array.from({ length: 10 }, (_, i) =>
        ball(-3.6 + (i % 5) * 1.8, -0.4 - Math.floor(i / 5) * 1.6, 0.95, swatches[(i + Math.floor(i / 5)) % 5]),
      ),
    ),
    pill: fill('pill', []),
    ring: fill('ring', []),
  };
}

function parts(): Poses {
  const cardHeight = 2.8;
  return {
    slab: fill('slab', [
      BASE,
      ...[-3, 0, 3].map((x, i) => pose([x, FLOOR + cardHeight / 2, -1.9], [2.3, cardHeight, 0.26], i === 2 ? C.lime : C.cream)),
    ]),
    pill: fill('pill', [
      ...[-3, 0, 3].map((x, i) => lying(x, 0.3, 2.3, 0.5, i === 0 ? C.lime : C.cream)),
      ...[-3, 0, 3].map((x, i) => lying(x, 1.6, 2.3, 0.5, i === 1 ? C.orange : C.cream)),
    ]),
    ball: fill(
      'ball',
      [-3, 0, 3].map((x, i) => ball(x + (i === 1 ? 0.7 : -0.7), 0.3, 0.42, i === 1 ? C.cream : C.dark, 0.5)),
    ),
    ring: fill('ring', []),
  };
}

function blocks(): Poses {
  const step = 0.32;
  return {
    slab: fill('slab', [
      BASE,
      ...Array.from({ length: 5 }, (_, i) =>
        pose([-1.2 + i * 0.6, FLOOR + step / 2 + i * step, 1.2 - i * 0.6], [5, step, 2.6], i === 4 ? C.lime : i % 2 ? C.cream : C.grey),
      ),
    ]),
    ball: fill('ball', [pose([2.6, FLOOR + 5 * step + 0.3, -1.2], [0.6, 0.6, 0.6], C.dark)]),
    pill: fill('pill', []),
    ring: fill('ring', []),
  };
}

function themes(): Poses {
  const screen: [number, number] = [3.8, 4.2];
  const left: Vec = [-2.3, FLOOR + screen[1] / 2, -1.2];
  const right: Vec = [2.3, FLOOR + screen[1] / 2, -1.2];
  const turnLeft = 0.2;
  const turnRight = -0.2;
  const face = 0.15 + 0.05;
  const lineDepth = 0.15 + 0.07;
  const lines = (center: Vec, turn: number, color: string) =>
    [0.2, -0.45, -1.1].map((y, i) =>
      pose(onFace(center, turn, lineDepth, [i === 2 ? -0.5 : 0, y]), [0.14, i === 2 ? 0.9 : 1.3, 0.14], color, [0, turn, Math.PI / 2]),
    );
  return {
    slab: fill('slab', [
      BASE,
      pose(left, [screen[0], screen[1], 0.3], C.cream, [0, turnLeft, 0]),
      pose(right, [screen[0], screen[1], 0.3], '#26211b', [0, turnRight, 0]),
      pose(onFace(left, turnLeft, face, [0, 1.2]), [3, 0.8, 0.1], C.lime, [0, turnLeft, 0]),
      pose(onFace(right, turnRight, face, [0, 1.2]), [3, 0.8, 0.1], C.lime, [0, turnRight, 0]),
    ]),
    pill: fill(
      'pill',
      [...lines(left, turnLeft, C.grey), ...lines(right, turnRight, '#5a4f43')].slice(0, 5).concat([lying(0, 1.9, 2.4, 0.8, C.cream)]),
    ),
    ball: fill('ball', [ball(0.75, 1.9, 0.6, C.orange, 0.8)]),
    ring: fill('ring', []),
  };
}

function ship(): Poses {
  const phone: Vec = [0, FLOOR + 3, -0.6];
  const face = 0.2 + 0.05;
  return {
    slab: fill('slab', [
      BASE,
      pose(phone, [3.4, 6, 0.4], '#26211b'),
      pose(onFace(phone, 0, face, [0, 1.8]), [2.8, 1.4, 0.1], C.lime),
      ...[0, 1, 2].map((i) => pose(onFace(phone, 0, face, [0, 0.35 - i * 0.95]), [2.8, 0.72, 0.1], C.cream)),
    ]),
    pill: fill('pill', [pose(onFace(phone, 0, face + 0.2, [0, -2.45]), [0.5, 0.9, 0.5], C.orange, [0, 0, Math.PI / 2])]),
    ball: fill(
      'ball',
      [0, 1, 2].map((i) => pose(onFace(phone, 0, face + 0.05 + 0.16, [0.95, 0.35 - i * 0.95]), [0.32, 0.32, 0.32], C.lime)),
    ),
    ring: fill('ring', []),
  };
}

/** The shapes the process model takes, one per step: tokens, parts, blocks, themes, ship. */
export const PROCESS_STEPS: readonly Poses[] = [tokens(), parts(), blocks(), themes(), ship()];
