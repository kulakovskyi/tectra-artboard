import { TxIconName } from '@tectra-ng/icons';
import { TectraPrimary } from '@tectra-ng/tokens';

/** A page of the editor: one scene with its own artboard, layout and world colour. */
export interface EditorChapter {
  id: EditorChapterId;
  index: string;
  label: string;
  color: string;
  world: readonly [string, string];
  draft: EditorDraft;
}

/** The plain wireframe a page shows before it builds itself. */
export interface EditorDraft {
  kicker: string;
  title: string;
  lead: string;
  cards: readonly string[];
  button: string;
}

/** Id of a page. */
export type EditorChapterId = 'hello' | 'build' | 'taste' | 'say-hello';

/** Kind of a layer, as the inspector names it. */
export type EditorLayerKind = 'Frame' | 'Text' | 'Component' | 'Group' | '3D';

/** A layer of an artboard that can be hovered, selected and inspected. */
export interface EditorLayer {
  id: string;
  label: string;
  chapter: EditorChapterId;
  kind: EditorLayerKind;
  icon: TxIconName;
  parent?: string;
  font?: string;
  states?: readonly string[];
}

/** Position and size of a layer inside its artboard, in CSS pixels. */
export interface LayerFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Tectra style a visitor can pick. */
export type EditorStyle = 'tectra' | 'edge' | 'paper';

/** Light or dark. */
export type EditorMode = 'light' | 'dark';

/** A tool of the bottom bar. */
export type EditorTool = 'select' | 'hand' | 'pen' | 'picker';

/** A tool with its label, icon and shortcut key. */
export interface EditorToolOption {
  id: EditorTool;
  label: string;
  icon: TxIconName;
  key: string;
}

/** An accent a visitor can pick, with its swatch colour. */
export interface EditorAccent {
  value: TectraPrimary;
  color: string;
  label: string;
}

/** Where the camera looks: a point of the canvas at the centre of the screen, its tilt and its zoom. */
export interface CameraPose {
  x: number;
  y: number;
  rotX: number;
  rotZ: number;
  scale: number;
}

/** What a page is doing at a moment of the story. */
export type PagePhase = 'before' | 'draft' | 'straighten' | 'read' | 'charge' | 'leave' | 'after';

/** One page at a moment of the story. */
export interface PageState {
  phase: PagePhase;
  intro: number;
  read: number;
  charge: number;
}

/** A place on a board where the camera stops for a while so something can play. */
export interface BoardPin {
  id: string;
  y: number;
  hold: number;
}

/** The measured size of a board and its pins. */
export interface BoardMetrics {
  height: number;
  pins: BoardPin[];
}

/** One step of the story, as a stretch of scroll. */
export interface StorySegment {
  kind: 'intro' | 'draft' | 'straighten' | 'move' | 'hold' | 'charge' | 'fly' | 'finale';
  page: number;
  start: number;
  length: number;
  from: CameraPose;
  to: CameraPose;
  pin?: string;
}

/** The whole story laid out along the scroll. */
export interface Story {
  segments: StorySegment[];
  total: number;
  readScale: number;
  flyDip: number;
}

/** Everything the page needs to know at one scroll position. */
export interface StoryFrame {
  camera: CameraPose;
  pages: PageState[];
  pins: Record<string, number>;
  finale: number;
  fly: number;
  flyFrom: number;
  charge: number;
  kind: StorySegment['kind'];
  page: number;
}

/** What the layout lets the rest of the page do with the scroll. */
export interface EditorNavigator {
  toChapter(id: EditorChapterId): void;
  toProgress(progress: number): void;
  play(): void;
  stop(): void;
}
