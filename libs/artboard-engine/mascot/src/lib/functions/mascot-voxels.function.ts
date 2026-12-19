import { TX_MASCOT_SPRITE } from '@tectra-ng/blocks/mascot';
import { MascotPart, MascotVoxel } from '../types/mascot.interface';

const LIMB_PARTS: Readonly<Record<string, MascotPart>> = { h: 'armLeft', H: 'armRight', l: 'legLeft', L: 'legRight' };

function depthAt(x: number, width: number): number {
  const edge = Math.abs(x) / (width / 2);
  return Math.max(1, Math.round(2 * Math.sqrt(Math.max(0, 1 - edge * edge))));
}

/** The mascot of the kit as voxels: the flat sprite given a rounded body, eyes, pupils, mouth, limbs and an antenna. */
export function mascotVoxels(): MascotVoxel[] {
  const width = TX_MASCOT_SPRITE[0].length;
  const centerX = (width - 1) / 2;
  const top = TX_MASCOT_SPRITE.length - 1;
  const voxels: MascotVoxel[] = [];
  const eyes: { x: number; y: number; depth: number }[] = [];
  TX_MASCOT_SPRITE.forEach((row, rowIndex) => {
    [...row].forEach((char, column) => {
      const x = column - centerX;
      const y = top - rowIndex;
      if ('#EM'.includes(char)) {
        const depth = depthAt(x, width);
        for (let z = -depth; z <= depth; z++) {
          voxels.push({ x, y, z, part: 'body', tone: z === -depth ? 'shade' : 'body', size: 1 });
        }
        if (char === 'E') {
          voxels.push({ x, y, z: depth + 0.45, part: 'eye', tone: 'eye', size: 1 });
          eyes.push({ x, y, depth });
        }
        if (char === 'M') voxels.push({ x, y, z: depth + 0.4, part: 'mouth', tone: 'pupil', size: 1 });
      } else if (LIMB_PARTS[char]) {
        voxels.push({ x, y, z: 0, part: LIMB_PARTS[char], tone: 'body', size: 1 });
      } else if (char === 'S') {
        voxels.push({ x, y: y - 0.5, z: 0, part: 'antenna', tone: 'shade', size: 0.7 });
      } else if (char === 'A') {
        voxels.push({ x, y: y - 0.3, z: 0, part: 'antenna', tone: 'glow', size: 1.3 });
      }
    });
  });
  for (const side of [-1, 1]) {
    const eye = eyes.filter((cell) => Math.sign(cell.x) === side);
    const x = eye.reduce((sum, cell) => sum + cell.x, 0) / eye.length;
    const y = eye.reduce((sum, cell) => sum + cell.y, 0) / eye.length - 0.4;
    const depth = Math.max(...eye.map((cell) => cell.depth));
    voxels.push({ x, y, z: depth + 1, part: 'pupil', tone: 'pupil', size: 0.95 });
  }
  return voxels;
}
