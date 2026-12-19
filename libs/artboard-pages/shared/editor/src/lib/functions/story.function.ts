import { BOARD_GAP, BOARD_WIDTH, FLY_DIP, FLY_DIP_MOBILE, STORY_LENGTHS } from '../data/story.data';
import { BoardMetrics, CameraPose, PageState, Story, StoryFrame, StorySegment } from '../types/editor.interface';
import { smooth } from './scene.function';

function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Horizontal centre of board `index` on the canvas. */
export function boardCenter(index: number, width = BOARD_WIDTH): number {
  return index * (width + BOARD_GAP) + width / 2;
}

/** Lays the story out along the scroll: for every page, how the camera arrives, waits, straightens, reads and leaves. */
export function buildStory(boards: readonly BoardMetrics[], vw: number, vh: number, mobile: boolean, boardWidth: number): Story {
  const readScale = mobile ? (vw - 16) / boardWidth : Math.min(1.25, (vw - 560) / boardWidth);
  const tiltScale = readScale * 0.7;
  const halfView = vh / 2 / readScale;
  const segments: StorySegment[] = [];
  let cursor = 0;
  const push = (segment: Omit<StorySegment, 'start'>) => {
    segments.push({ ...segment, start: cursor });
    cursor += segment.length;
  };
  boards.forEach((board, page) => {
    const x = boardCenter(page, boardWidth);
    const tiltY = Math.min(board.height * 0.4, (vh * 0.3) / tiltScale);
    const readStart = halfView - 48 / readScale;
    const readEnd = Math.max(readStart, board.height - halfView + 110 / readScale);
    const tilted = (rotZ: number, zoom: number): CameraPose => ({ x, y: tiltY, rotX: 40, rotZ, scale: tiltScale * zoom });
    const flat = (y: number): CameraPose => ({ x, y, rotX: 0, rotZ: 0, scale: readScale });
    if (page === 0) push({ kind: 'intro', page, length: STORY_LENGTHS.intro * vh, from: tilted(-2, 1), to: tilted(-9, 1.1) });
    else push({ kind: 'draft', page, length: STORY_LENGTHS.draft * vh, from: tilted(-2, 1), to: tilted(-9, 1.1) });
    push({ kind: 'straighten', page, length: STORY_LENGTHS.straighten * vh, from: tilted(-9, 1.1), to: flat(readStart) });
    let y = readStart;
    const stops = [...board.pins].map((pin) => ({ ...pin, y: Math.min(readEnd, Math.max(readStart, pin.y)) })).sort((a, b) => a.y - b.y);
    for (const pin of stops) {
      push({ kind: 'move', page, length: Math.max(1, (pin.y - y) * readScale * STORY_LENGTHS.read), from: flat(y), to: flat(pin.y) });
      push({
        kind: 'hold',
        page,
        length: pin.hold * vh,
        from: flat(pin.y),
        to: flat(pin.y),
        pin: pin.id,
      });
      y = pin.y;
    }
    push({ kind: 'move', page, length: Math.max(1, (readEnd - y) * readScale * STORY_LENGTHS.read), from: flat(y), to: flat(readEnd) });
    if (page < boards.length - 1) {
      push({ kind: 'charge', page, length: STORY_LENGTHS.charge * vh, from: flat(readEnd), to: flat(readEnd) });
      const next = boards[page + 1];
      const nextTilt = Math.min(next.height * 0.4, (vh * 0.3) / tiltScale);
      push({
        kind: 'fly',
        page,
        length: STORY_LENGTHS.fly * vh,
        from: flat(readEnd),
        to: { x: boardCenter(page + 1, boardWidth), y: nextTilt, rotX: 40, rotZ: -2, scale: tiltScale },
      });
    } else {
      push({ kind: 'finale', page, length: STORY_LENGTHS.finale * vh, from: flat(readEnd), to: flat(readEnd) });
    }
  });
  return { segments, total: cursor, readScale, flyDip: mobile ? FLY_DIP_MOBILE : FLY_DIP };
}

/** Where the camera is and what every page does at `scroll` pixels into the story. */
export function storyAt(story: Story, scroll: number, pages: number): StoryFrame {
  const segments = story.segments;
  const found = segments.findIndex((segment) => scroll < segment.start + segment.length);
  const segment = segments[found === -1 ? segments.length - 1 : found];
  const t = Math.min(1, Math.max(0, (scroll - segment.start) / segment.length));
  const { from, to } = segment;
  let camera: CameraPose;
  if (segment.kind === 'fly') {
    const e = ease(t);
    camera = {
      x: lerp(from.x, to.x, e),
      y: lerp(from.y, to.y, e),
      rotX: lerp(from.rotX, to.rotX, smooth(0.2, 1, t)),
      rotZ: lerp(from.rotZ, to.rotZ, smooth(0.3, 1, t)),
      scale: lerp(from.scale, to.scale, e) - Math.sin(Math.PI * t) * from.scale * story.flyDip,
    };
  } else {
    const e = segment.kind === 'straighten' || segment.kind === 'move' ? ease(t) : t;
    camera = {
      x: lerp(from.x, to.x, e),
      y: lerp(from.y, to.y, e),
      rotX: lerp(from.rotX, to.rotX, e),
      rotZ: lerp(from.rotZ, to.rotZ, e),
      scale: lerp(from.scale, to.scale, e),
    };
  }
  const pins: Record<string, number> = {};
  for (const item of segments) {
    if (item.kind !== 'hold' || !item.pin) continue;
    pins[item.pin] = scroll <= item.start ? 0 : scroll >= item.start + item.length ? 1 : (scroll - item.start) / item.length;
  }
  const states: PageState[] = Array.from({ length: pages }, (_, page) => {
    const own = segments.filter((item) => item.page === page);
    const first = own[0];
    const last = own[own.length - 1];
    const reads = own.filter((item) => item.kind === 'move' || item.kind === 'hold');
    const readFrom = reads[0]?.start ?? 0;
    const readTo = reads.length ? reads[reads.length - 1].start + reads[reads.length - 1].length : 1;
    const read = Math.min(1, Math.max(0, (scroll - readFrom) / Math.max(1, readTo - readFrom)));
    const intro = first.kind === 'intro' ? Math.min(1, scroll / first.length) : 1;
    let phase: PageState['phase'];
    if (scroll < first.start) phase = page > 0 && segment.kind === 'fly' && segment.page === page - 1 ? 'draft' : 'before';
    else if (scroll >= last.start + last.length) phase = 'after';
    else if (segment.page !== page) phase = segment.kind === 'fly' && segment.page === page ? 'leave' : 'after';
    else if (segment.kind === 'intro' || segment.kind === 'draft') phase = 'draft';
    else if (segment.kind === 'straighten') phase = 'straighten';
    else if (segment.kind === 'charge') phase = 'charge';
    else if (segment.kind === 'fly') phase = 'leave';
    else phase = 'read';
    const charge = segment.page === page && segment.kind === 'charge' ? t : 0;
    return { phase, intro, read, charge };
  });
  return {
    camera,
    pages: states,
    pins,
    finale: segment.kind === 'finale' ? t : 0,
    fly: segment.kind === 'fly' ? t : 0,
    flyFrom: segment.page,
    charge: segment.kind === 'charge' ? t : 0,
    kind: segment.kind,
    page: segment.kind === 'fly' && t > 0.5 ? segment.page + 1 : segment.page,
  };
}
