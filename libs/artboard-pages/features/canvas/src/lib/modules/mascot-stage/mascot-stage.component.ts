import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { EditorStateService, smooth } from '@artboard-pages/shared/editor';
import type { MascotSwarm } from '@artboard-engine/mascot';
import { MASCOT_STATE_ASSEMBLY } from '../../data/canvas.data';

@Component({
  selector: 'art-mascot-stage',
  templateUrl: './mascot-stage.component.html',
  styleUrl: './mascot-stage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MascotStageComponent {
  private readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly swarm = signal<MascotSwarm | null>(null);

  private readonly assembly = computed(() => {
    const forced = this.state.mascotState();
    if (forced) return MASCOT_STATE_ASSEMBLY[forced] ?? 1;
    const page = this.state.pages()[0];
    return page.phase === 'draft' ? smooth(0.55, 1, page.intro) : 1;
  });

  constructor() {
    effect(() => {
      const value = this.assembly();
      this.swarm()?.setAssembly(value);
    });
    effect(() => {
      this.state.accent();
      this.state.mode();
      this.state.style();
      const swarm = this.swarm();
      if (swarm) untracked(() => this.recolor(swarm));
    });
    afterNextRender(() => void this.start());
  }

  protected hop(): void {
    this.swarm()?.hop();
  }

  private async start(): Promise<void> {
    const view = this.document.defaultView;
    if (!view) return;
    const { MascotSwarm, readMascotColors } = await import('@artboard-engine/mascot');
    const host = this.host.nativeElement;
    const swarm = new MascotSwarm({
      canvas: this.canvas().nativeElement,
      colors: readMascotColors(host),
      reducedMotion: view.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
    const resize = new ResizeObserver(() => swarm.resize(host.offsetWidth, host.offsetHeight));
    resize.observe(host);
    const visibility = new IntersectionObserver(([entry]) => swarm.setActive(entry.isIntersecting), { rootMargin: '200px' });
    visibility.observe(host);
    const pointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      swarm.setPointer(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    view.addEventListener('pointermove', pointer, { passive: true });
    swarm.setAssembly(untracked(() => this.assembly()));
    this.swarm.set(swarm);
    this.destroyRef.onDestroy(() => {
      view.removeEventListener('pointermove', pointer);
      resize.disconnect();
      visibility.disconnect();
      swarm.dispose();
    });
  }

  private recolor(swarm: MascotSwarm): void {
    this.document.defaultView?.setTimeout(() => {
      void import('@artboard-engine/mascot').then(({ readMascotColors }) => swarm.setColors(readMascotColors(this.host.nativeElement)));
    }, 60);
  }
}
