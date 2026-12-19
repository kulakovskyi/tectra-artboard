import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  BOARD_WIDTH,
  BOARD_WIDTH_MOBILE,
  buildStory,
  CAMERA_FOLLOW,
  CAMERA_LEAN,
  CAMERA_LEAN_MAX,
  CameraPose,
  EDITOR_CHAPTERS,
  EDITOR_PEER_COLOR,
  EDITOR_PLAY_SPEED,
  EDITOR_SELECT_COLOR,
  EDITOR_TOOLS,
  EditorStateService,
  Story,
  storyAt,
} from '@artboard-pages/shared/editor';
import { MOBILE_QUERY, TOOLBAR_RESIZE_PX } from '../../data/shell.data';
import { CollabCursorComponent } from '../collab-cursor/collab-cursor.component';
import { CursorLayerComponent } from '../cursor-layer/cursor-layer.component';
import { InspectorPanelComponent } from '../inspector-panel/inspector-panel.component';
import { PagesPanelComponent } from '../pages-panel/pages-panel.component';
import { PenLayerComponent } from '../pen-layer/pen-layer.component';
import { TimelineBarComponent } from '../timeline-bar/timeline-bar.component';

@Component({
  selector: 'art-editor-layout',
  imports: [
    RouterOutlet,
    PagesPanelComponent,
    InspectorPanelComponent,
    TimelineBarComponent,
    CollabCursorComponent,
    CursorLayerComponent,
    PenLayerComponent,
  ],
  templateUrl: './editor-layout.component.html',
  styleUrl: './editor-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [EditorStateService],
  host: {
    class: 'editor',
    '[class.editor--raw]': '!state.tasteOn()',
    '[class.editor--hand]': 'state.tool() === "hand"',
    '[class.editor--finale]': 'state.finale() > 0.06',
    '[style.--art-select]': 'selectColor',
    '[style.--art-peer]': 'peerColor',
    '[style.--art-world]': 'state.world()',
    '(click)': 'state.tool() === "select" && state.select(null)',
    '(pointermove)': 'state.rememberPointer($event.clientX, $event.clientY)',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class EditorLayoutComponent {
  protected readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly selectColor = EDITOR_SELECT_COLOR;
  protected readonly peerColor = EDITOR_PEER_COLOR;
  protected readonly scrollHeight = signal('300vh');
  protected readonly pan = signal({ x: 0, y: 0 });
  protected readonly panning = signal(false);
  private readonly viewport = signal({ w: 1440, h: 900, mobile: false });
  private story: Story | null = null;

  constructor() {
    effect(() => {
      const boards = this.state.boards();
      const view = this.viewport();
      if (boards.some((board) => !board)) return;
      untracked(() => {
        this.story = buildStory(
          boards.map((board) => board!),
          view.w,
          view.h,
          view.mobile,
          this.state.boardWidth(),
        );
        this.scrollHeight.set(`${Math.round(this.story.total + view.h)}px`);
      });
    });
    afterNextRender(() => void this.start());
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.state.tool() !== 'hand' || event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('.art-panel')) return;
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY };
    this.panning.set(true);
    const view = this.document.defaultView;
    const move = (next: PointerEvent) => this.pan.set({ x: next.clientX - start.x, y: next.clientY - start.y });
    const up = () => {
      this.panning.set(false);
      this.pan.set({ x: 0, y: 0 });
      view?.removeEventListener('pointermove', move);
      view?.removeEventListener('pointerup', up);
    };
    view?.addEventListener('pointermove', move);
    view?.addEventListener('pointerup', up);
  }

  private async start(): Promise<void> {
    const view = this.document.defaultView;
    if (!view) return;
    const [{ gsap }, { default: Lenis }] = await Promise.all([import('gsap'), import('lenis')]);
    const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = view.matchMedia(MOBILE_QUERY);
    const measureView = () => {
      const mobile = mobileQuery.matches;
      const last = this.viewport();
      const toolbarOnly = mobile && last.mobile && last.w === view.innerWidth && Math.abs(last.h - view.innerHeight) < TOOLBAR_RESIZE_PX;
      if (toolbarOnly) return;
      this.state.boardWidth.set(mobile ? BOARD_WIDTH_MOBILE : BOARD_WIDTH);
      this.viewport.set({ w: view.innerWidth, h: view.innerHeight, mobile });
    };
    measureView();
    view.addEventListener('resize', measureView);

    const lenis = new Lenis({ lerp: reduced ? 1 : 0.1 });
    const camera: CameraPose = { x: 560, y: 400, rotX: 40, rotZ: -2, scale: 0.8 };
    let lean = 0;
    let lastScroll = -1;
    let placed = false;
    let clock = 0;
    let world: HTMLElement | null = null;

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      clock = time;
      const story = this.story;
      if (!story) return;
      world ??= this.document.querySelector<HTMLElement>('[data-world]');
      if (!world) return;
      const scroll = Math.min(story.total, lenis.scroll);
      const frame = storyAt(story, scroll, EDITOR_CHAPTERS.length);
      if (scroll !== lastScroll) {
        lastScroll = scroll;
        this.state.story.set(frame);
        this.state.progress.set(scroll / Math.max(1, story.total));
        if (this.state.playing() && scroll >= story.total - 1) this.state.playing.set(false);
      }
      const follow = reduced || !placed ? 1 : CAMERA_FOLLOW;
      placed = true;
      const target = frame.camera;
      camera.x += (target.x - camera.x) * follow;
      camera.y += (target.y - camera.y) * follow;
      camera.rotX += (target.rotX - camera.rotX) * follow;
      camera.rotZ += (target.rotZ - camera.rotZ) * follow;
      camera.scale += (target.scale - camera.scale) * follow;
      const reading = frame.kind === 'move' || frame.kind === 'hold' || frame.kind === 'charge';
      const wanted = reading && !reduced ? Math.max(-CAMERA_LEAN_MAX, Math.min(CAMERA_LEAN_MAX, (target.y - camera.y) * CAMERA_LEAN)) : 0;
      lean += (wanted - lean) * 0.08;
      const charge = reduced ? 0 : frame.charge * frame.charge;
      const shakeX = charge * (Math.sin(clock * 61) * 5 + Math.sin(clock * 37) * 3);
      const shakeY = charge * Math.cos(clock * 53) * 4;
      const pulse = 1 + charge * (Math.sin(clock * 24) * 0.02 + 0.03);
      const { w, h } = this.viewport();
      world.style.transform =
        `translate3d(${w / 2}px, ${h / 2}px, 0) rotateX(${(camera.rotX + lean).toFixed(3)}deg) rotateZ(${camera.rotZ.toFixed(3)}deg) ` +
        `scale3d(${(camera.scale * pulse).toFixed(4)}, ${(camera.scale * pulse).toFixed(4)}, 1) ` +
        `translate3d(${(-camera.x + shakeX).toFixed(1)}px, ${(-camera.y + shakeY).toFixed(1)}px, 0)`;
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let last = performance.now();
    const play = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (this.state.playing()) lenis.scrollTo(lenis.scroll + EDITOR_PLAY_SPEED * dt, { immediate: true });
    };
    gsap.ticker.add(play);
    const stop = () => this.state.playing.set(false);
    view.addEventListener('wheel', stop, { passive: true });
    view.addEventListener('touchstart', stop, { passive: true });

    const jump = (index: number) => {
      const segment = this.story?.segments.find((item) => item.page === index && (item.kind === 'move' || item.kind === 'hold'));
      const draft = this.story?.segments.find((item) => item.page === index && (item.kind === 'draft' || item.kind === 'intro'));
      const target = index === 0 ? (segment?.start ?? 0) : draft ? draft.start + draft.length * 0.55 : (segment?.start ?? 0);
      lenis.scrollTo(target, { duration: 2, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    };
    this.state.attachNavigator({
      toChapter: (id) => jump(EDITOR_CHAPTERS.findIndex((chapter) => chapter.id === id)),
      toProgress: (progress) => lenis.scrollTo(progress * (this.story?.total ?? lenis.limit), { immediate: true }),
      play: () => {
        last = performance.now();
        if (lenis.scroll >= (this.story?.total ?? lenis.limit) - 1) lenis.scrollTo(0, { immediate: true });
        this.state.playing.set(true);
      },
      stop,
    });

    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, [contenteditable]') || event.metaKey || event.ctrlKey || event.altKey) return;
      const tool = EDITOR_TOOLS.find((item) => item.key.toLowerCase() === event.key.toLowerCase());
      if (tool) this.state.setTool(tool.id);
      else if (event.key === 'Escape') this.state.setTool('select');
      else if (/^[1-4]$/.test(event.key)) jump(Number(event.key) - 1);
    };
    view.addEventListener('keydown', keys);

    this.destroyRef.onDestroy(() => {
      this.state.attachNavigator(null);
      view.removeEventListener('resize', measureView);
      view.removeEventListener('wheel', stop);
      view.removeEventListener('touchstart', stop);
      view.removeEventListener('keydown', keys);
      gsap.ticker.remove(tick);
      gsap.ticker.remove(play);
      lenis.destroy();
    });
  }
}
