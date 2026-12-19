import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { EditorStateService, smooth } from '@artboard-pages/shared/editor';
import type { MascotColors, MascotSwarm } from '@artboard-engine/mascot';
import { TxConfetti } from '@tectra-ng/blocks/confetti';
import { ACCENT_PALETTES } from '@tectra-ng/tokens';
import { COMPANION_CANVAS_SIZE, COMPANION_PAGE_ACCENTS, COMPANION_SPLIT_TINTS } from '../../data/canvas.data';
import { CompanionMood } from '../../types/canvas.interface';

@Component({
  selector: 'art-companion',
  imports: [TxConfetti],
  templateUrl: './companion.component.html',
  styleUrl: './companion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-mood]': 'mood()' },
})
export class CompanionComponent {
  private readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly size = COMPANION_CANVAS_SIZE;
  protected readonly mood = signal<CompanionMood>('idle');
  protected readonly bursts = signal<{ id: number; x: number; y: number }[]>([]);

  constructor() {
    afterNextRender(() => void this.start());
  }

  private colorsFor(page: number): MascotColors {
    const palette = ACCENT_PALETTES[COMPANION_PAGE_ACCENTS[page] ?? 'orange'];
    return { body: palette[500], shade: palette[700], glow: palette[300], dust: palette[600], eye: '#ffffff', pupil: '#1c1917' };
  }

  private async start(): Promise<void> {
    const view = this.document.defaultView;
    if (!view) return;
    const { MascotSwarm } = await import('@artboard-engine/mascot');
    const canvas = this.canvas().nativeElement;
    const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const swarm: MascotSwarm = new MascotSwarm({ canvas, colors: this.colorsFor(0), reducedMotion: reduced });
    swarm.resize(COMPANION_CANVAS_SIZE, COMPANION_CANVAS_SIZE);
    swarm.setAssembly(1);
    swarm.setActive(true);

    const place = { x: view.innerWidth - 260, y: view.innerHeight * 0.36, scale: 0.42, ready: false };
    let colourPage = 0;
    let trick: { page: number; started: number } | null = null;
    const done = new Set<number>();
    let popped = false;
    let poppedAt = 0;
    let pointer = { x: 0, y: 0 };
    let frame = 0;

    const impact = (page: number) => {
      const board = this.document.querySelector<HTMLElement>(`[data-board="${page}"] .board__body`);
      if (!board) return null;
      const rect = board.getBoundingClientRect();
      const y = Math.min(
        view.innerHeight - 260,
        Math.max(140, rect.top + Math.min(rect.height * 0.5, Math.max(120, (view.innerHeight - rect.top) * 0.3))),
      );
      return { x: rect.left + rect.width * 0.7, y, origin: { x: 0.7, y: Math.max(0.02, Math.min(0.98, (y - rect.top) / rect.height)) } };
    };

    const loop = (now: number) => {
      frame = view.requestAnimationFrame(loop);
      const story = this.state.story();
      if (!story) return;
      const vw = view.innerWidth;
      const vh = view.innerHeight;
      const mobile = vw < 1100;
      const page = story.page;
      const states = story.pages;
      if (page !== colourPage && !trick) {
        colourPage = page;
        swarm.setColors(this.colorsFor(page));
      }
      const board = this.document.querySelector<HTMLElement>(`[data-board="${page}"] .board__body`);
      const rect = board?.getBoundingClientRect();
      let target = {
        x: mobile ? vw - 64 : Math.min((rect?.right ?? vw) + 40, vw - 300),
        y: mobile ? 120 : Math.max(150, Math.min(vh * 0.42, (rect?.top ?? 0) + 180)),
        scale: mobile ? 0.26 : 0.42,
      };
      let mood: CompanionMood = 'idle';
      let charge = 0;
      let roll = 0;
      let split = 0;
      let tints: readonly string[] | null = null;
      let assembly = popped ? 0 : 1;

      for (const index of [1, 2, 3]) {
        if (states[index].phase === 'before' && done.has(index)) {
          done.delete(index);
          if (index === 3) popped = false;
        }
      }
      const due = [1, 2, 3].find(
        (index) => ['draft', 'straighten', 'read'].includes(states[index].phase) && !this.state.swept()[index] && !done.has(index),
      );
      if (due && (!trick || trick.page !== due)) {
        trick = { page: due, started: now };
        colourPage = due;
        swarm.setColors(this.colorsFor(due));
      }
      if (trick && states[trick.page].phase === 'before') trick = null;

      if (story.finale > 0) {
        mood = 'finale';
        popped = false;
        assembly = smooth(0.2, 0.55, story.finale);
        target = { x: vw / 2, y: vh * 0.56, scale: mobile ? 0.8 : 1.05 };
      } else if (trick) {
        const t = (now - trick.started) / 1000;
        const hit = impact(trick.page);
        const length = trick.page === 1 ? 1.3 : trick.page === 2 ? 1.9 : 1.1;
        if (hit) {
          const travel = smooth(trick.page === 2 ? 0.9 : 0.1, trick.page === 2 ? 1.5 : 0.85, t);
          target = {
            x: target.x + (hit.x - target.x) * travel,
            y: target.y + (hit.y - target.y) * travel,
            scale: target.scale * (1 - travel * 0.25),
          };
        }
        if (trick.page === 1) {
          mood = 'rolling';
          roll = -smooth(0.1, 0.9, t) * Math.PI * 4;
        } else if (trick.page === 2) {
          mood = 'splitting';
          split = Math.min(smooth(0.05, 0.35, t), 1 - smooth(1.1, 1.6, t));
          tints = COMPANION_SPLIT_TINTS;
          target.scale *= 1 + split * 1.2;
        } else {
          mood = t > 0.85 ? 'popped' : 'flying';
          if (t > 0.85 && !popped) {
            popped = true;
            poppedAt = now;
            if (hit) {
              const id = Date.now();
              this.bursts.update((list) => [...list, { id, x: hit.x, y: hit.y }]);
              view.setTimeout(() => this.bursts.update((list) => list.filter((item) => item.id !== id)), 1800);
            }
          }
          assembly = popped ? 0 : 1;
        }
        if (t >= length && hit) {
          this.state.markSwept(trick.page, hit.origin);
          done.add(trick.page);
          if (trick.page === 1) swarm.hop();
          trick = null;
        }
      } else if (story.kind === 'charge') {
        mood = 'charging';
        charge = story.charge;
      } else if (story.kind === 'fly') {
        mood = 'flying';
        roll = Math.sin(story.fly * Math.PI) * -0.6;
      }

      const follow = reduced || !place.ready ? 1 : mood === 'flying' ? 0.07 : 0.14;
      place.ready = true;
      place.x += (target.x - place.x) * follow;
      place.y += (target.y - place.y) * follow;
      place.scale += (target.scale - place.scale) * follow;
      swarm.setSpin(roll);
      swarm.setCharge(charge);
      swarm.setSplit(split, tints);
      swarm.setAssembly(assembly);
      swarm.setPointer((pointer.x - place.x) / 400, -(pointer.y - place.y) / 400);
      canvas.style.opacity = popped && mood !== 'finale' && now - poppedAt > 1400 ? '0' : '1';
      canvas.style.transform = `translate(${(place.x - COMPANION_CANVAS_SIZE / 2).toFixed(1)}px, ${(place.y - COMPANION_CANVAS_SIZE / 2).toFixed(1)}px) scale(${place.scale.toFixed(3)})`;
      if (this.mood() !== mood) this.mood.set(mood);
    };
    frame = view.requestAnimationFrame(loop);
    const move = (event: PointerEvent) => (pointer = { x: event.clientX, y: event.clientY });
    view.addEventListener('pointermove', move, { passive: true });
    this.destroyRef.onDestroy(() => {
      view.cancelAnimationFrame(frame);
      view.removeEventListener('pointermove', move);
      swarm.dispose();
    });
  }
}
