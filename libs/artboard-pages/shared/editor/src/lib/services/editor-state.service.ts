import { computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { TxThemeService } from '@tectra-ng/core/config';
import { TECTRA_STYLES } from '@tectra-ng/themes';
import { TectraPrimary } from '@tectra-ng/tokens';
import { EDITOR_ACCENTS, EDITOR_CHAPTERS, EDITOR_LAYERS } from '../data/editor.data';
import {
  EditorAccent,
  EditorChapterId,
  EditorLayer,
  EditorMode,
  EditorNavigator,
  EditorStyle,
  EditorTool,
  BoardMetrics,
  LayerFrame,
  PageState,
  StoryFrame,
} from '../types/editor.interface';

/** The state of the editor: where the story is, which scene is on stage, the selection, the tool and the look. */
@Injectable()
export class EditorStateService {
  private readonly theme = inject(TxThemeService);
  private readonly document = inject(DOCUMENT);
  private readonly elements = new Map<string, HTMLElement>();
  private navigator: EditorNavigator | null = null;
  readonly boards = signal<(BoardMetrics | null)[]>(EDITOR_CHAPTERS.map(() => null));
  readonly boardWidth = signal(1120);
  private revealPoint = { x: 0, y: 0 };

  readonly story = signal<StoryFrame | null>(null);
  readonly progress = signal(0);
  readonly swept = signal<boolean[]>(EDITOR_CHAPTERS.map((_, index) => index === 0));
  readonly sweepOrigin = signal<{ x: number; y: number }[]>(EDITOR_CHAPTERS.map(() => ({ x: 0.72, y: 0.18 })));
  readonly selected = signal<string | null>(null);
  readonly hovered = signal<string | null>(null);
  readonly playing = signal(false);
  readonly tasteOn = signal(true);
  readonly mascotState = signal<string | null>(null);
  readonly builtOverride = signal<Record<string, boolean>>({});
  readonly tool = signal<EditorTool>('select');
  readonly measureTick = signal(0);
  readonly picked = signal<EditorAccent | null>(null);

  readonly accent = computed(() => this.theme.primary());
  readonly style = computed(() => this.theme.style().name as EditorStyle);
  readonly mode = computed(() => this.theme.mode() as EditorMode);

  readonly pages = computed<PageState[]>(
    () =>
      this.story()?.pages ??
      EDITOR_CHAPTERS.map((_, index) => ({ phase: index === 0 ? 'draft' : 'before', intro: 0, read: 0, charge: 0 }) as PageState),
  );
  readonly pins = computed(() => this.story()?.pins ?? {});
  readonly finale = computed(() => this.story()?.finale ?? 0);
  readonly activeIndex = computed(() => this.story()?.page ?? 0);
  readonly activeChapter = computed<EditorChapterId>(() => EDITOR_CHAPTERS[this.activeIndex()].id);
  readonly chapter = computed(() => EDITOR_CHAPTERS[this.activeIndex()]);
  readonly chapterLayers = computed(() => EDITOR_LAYERS.filter((layer) => layer.chapter === this.activeChapter()));
  readonly world = computed(() => {
    const story = this.story();
    const side = this.mode() === 'dark' ? 1 : 0;
    if (!story || story.kind !== 'fly') return EDITOR_CHAPTERS[story?.page ?? 0].world[side];
    const from = EDITOR_CHAPTERS[story.flyFrom].world[side];
    const to = EDITOR_CHAPTERS[Math.min(EDITOR_CHAPTERS.length - 1, story.flyFrom + 1)].world[side];
    const mix = Math.round(Math.min(1, Math.max(0, (story.fly - 0.25) / 0.5)) * 100);
    return `color-mix(in srgb, ${from}, ${to} ${mix}%)`;
  });
  readonly inspected = computed<EditorLayer>(() => {
    const id = this.hovered() ?? this.selected();
    return EDITOR_LAYERS.find((layer) => layer.id === id && layer.chapter === this.activeChapter()) ?? this.chapterLayers()[0];
  });
  readonly frame = computed<LayerFrame>(() => {
    this.measureTick();
    return this.measure(this.inspected().id);
  });
  readonly layerState = computed(() => {
    const layer = this.inspected();
    if (layer.id === 'taste-switch') return this.tasteOn() ? 'on' : 'off';
    if (layer.id === 'mascot') return this.mascotState() ?? 'placed';
    if (layer.chapter === 'build' && layer.states) return this.isBuilt(layer.id, this.pins()['build'] ?? 0) ? 'built' : 'skeleton';
    return null;
  });

  registerLayer(id: string, element: HTMLElement): void {
    this.elements.set(id, element);
  }

  unregisterLayer(id: string): void {
    this.elements.delete(id);
  }

  attachNavigator(navigator: EditorNavigator | null): void {
    this.navigator = navigator;
  }

  measure(id: string): LayerFrame {
    const element = this.elements.get(id);
    if (!element) return { x: 0, y: 0, w: 0, h: 0 };
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = element;
    while (node && !node.hasAttribute('data-artboard')) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return { x: Math.round(x), y: Math.round(y), w: element.offsetWidth, h: element.offsetHeight };
  }

  isBuilt(id: string, progress: number): boolean {
    const forced = this.builtOverride()[id];
    if (forced !== undefined) return forced;
    const order = EDITOR_LAYERS.filter((layer) => layer.parent === 'bento').findIndex((layer) => layer.id === id);
    return progress > 0.06 + order * 0.14;
  }

  select(id: string | null): void {
    this.selected.set(id);
    const layer = EDITOR_LAYERS.find((item) => item.id === id);
    if (layer && layer.chapter !== this.activeChapter()) this.navigator?.toChapter(layer.chapter);
  }

  hover(id: string | null): void {
    this.hovered.set(id);
  }

  setLayerState(value: string): void {
    const id = this.inspected().id;
    if (id === 'taste-switch') this.tasteOn.set(value === 'on');
    else if (id === 'mascot') this.mascotState.set(value);
    else if (value === 'built' || value === 'skeleton') this.builtOverride.update((map) => ({ ...map, [id]: value === 'built' }));
  }

  registerBoard(index: number, metrics: BoardMetrics): void {
    this.boards.update((list) => list.map((item, i) => (i === index ? metrics : item)));
  }

  setOrigin(index: number, origin: { x: number; y: number }): void {
    this.sweepOrigin.update((list) => list.map((item, i) => (i === index ? origin : item)));
  }

  markSwept(index: number, origin: { x: number; y: number }): void {
    this.sweepOrigin.update((list) => list.map((item, i) => (i === index ? origin : item)));
    this.swept.update((list) => list.map((item, i) => (i === index ? true : item)));
  }

  resetSwept(index: number): void {
    if (index === 0 || !this.swept()[index]) return;
    this.swept.update((list) => list.map((item, i) => (i === index ? false : item)));
  }

  setTool(tool: EditorTool): void {
    this.tool.set(tool);
  }

  rememberPointer(x: number, y: number): void {
    this.revealPoint = { x, y };
  }

  setAccent(primary: TectraPrimary): void {
    if (primary !== this.accent()) this.reveal(() => this.theme.updateTheme({ primary }));
  }

  setStyle(style: EditorStyle): void {
    if (style !== this.style()) this.reveal(() => this.theme.updateTheme({ style: TECTRA_STYLES[style] }));
  }

  setMode(mode: EditorMode): void {
    if (mode !== this.mode()) this.reveal(() => this.theme.setMode(mode));
  }

  pickColor(rgb: readonly [number, number, number]): EditorAccent {
    const nearest = EDITOR_ACCENTS.map((accent) => {
      const hex = accent.color.replace('#', '');
      const parts = [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
      const distance = parts.reduce((sum, part, index) => sum + (part - rgb[index]) ** 2, 0);
      return { accent, distance };
    }).sort((a, b) => a.distance - b.distance)[0].accent;
    this.picked.set(nearest);
    this.setAccent(nearest.value);
    return nearest;
  }

  toChapter(id: EditorChapterId): void {
    this.navigator?.toChapter(id);
  }

  toProgress(progress: number): void {
    this.navigator?.toProgress(progress);
  }

  togglePlay(): void {
    if (this.playing()) this.navigator?.stop();
    else this.navigator?.play();
  }

  private reveal(apply: () => void): void {
    const view = this.document.defaultView;
    const transition = (this.document as Document & { startViewTransition?: (update: () => void) => unknown }).startViewTransition;
    if (!view || !transition || view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
      return;
    }
    const root = this.document.documentElement;
    root.style.setProperty('--reveal-x', `${this.revealPoint.x}px`);
    root.style.setProperty('--reveal-y', `${this.revealPoint.y}px`);
    transition.call(this.document, apply);
  }
}
