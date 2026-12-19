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
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { ProcessModel } from '@artboard-engine/mascot';
import { PROCESS_HINT, PROCESS_STEP_DWELL_MS, PROCESS_STEPS_COPY } from '../../data/canvas.data';

@Component({
  selector: 'art-process-section',
  templateUrl: './process-section.component.html',
  styleUrl: './process-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--step]': 'step()' },
})
export class ProcessSectionComponent {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly model = signal<ProcessModel | null>(null);

  readonly progress = input(0);

  protected readonly steps = PROCESS_STEPS_COPY;
  protected readonly hint = PROCESS_HINT;
  private readonly target = computed(() => Math.min(this.steps.length - 1, Math.floor(this.progress() * this.steps.length)));
  protected readonly step = signal(0);
  private stepTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this.target();
      this.advance();
    });
    effect(() => {
      const step = this.step();
      this.model()?.setStep(step);
    });
    afterNextRender(() => void this.start());
    this.destroyRef.onDestroy(() => {
      if (this.stepTimer) clearTimeout(this.stepTimer);
    });
  }

  private advance(): void {
    if (this.stepTimer) return;
    const current = this.step();
    const target = this.target();
    if (current === target) return;
    this.step.set(current + Math.sign(target - current));
    this.stepTimer = setTimeout(() => {
      this.stepTimer = null;
      this.advance();
    }, PROCESS_STEP_DWELL_MS);
  }

  protected hold(on: boolean): void {
    this.model()?.setExplode(on);
  }

  private async start(): Promise<void> {
    const view = this.document.defaultView;
    if (!view) return;
    const { ProcessModel } = await import('@artboard-engine/mascot');
    const canvas = this.canvas().nativeElement;
    const model = new ProcessModel({ canvas, reducedMotion: view.matchMedia('(prefers-reduced-motion: reduce)').matches });
    const resize = new ResizeObserver(() => model.resize(canvas.offsetWidth, canvas.offsetHeight));
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => model.setActive(entry.isIntersecting), { rootMargin: '200px' });
    visibility.observe(canvas);
    const pointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      model.setPointer(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    view.addEventListener('pointermove', pointer, { passive: true });
    this.model.set(model);
    this.destroyRef.onDestroy(() => {
      view.removeEventListener('pointermove', pointer);
      resize.disconnect();
      visibility.disconnect();
      model.dispose();
    });
  }
}
