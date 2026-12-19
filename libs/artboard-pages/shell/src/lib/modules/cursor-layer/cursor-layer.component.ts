import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { EditorStateService, TOOL_GLYPHS } from '@artboard-pages/shared/editor';

@Component({
  selector: 'art-cursor-layer',
  templateUrl: './cursor-layer.component.html',
  styleUrl: './cursor-layer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.cursor--on]': 'enabled()' },
})
export class CursorLayerComponent {
  protected readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly pointer = viewChild.required<ElementRef<HTMLElement>>('pointer');

  protected readonly enabled = signal(false);
  protected readonly over = signal<'none' | 'link' | 'text'>('none');
  protected readonly pressed = signal(false);
  protected readonly hidden = signal(true);
  protected readonly swatch = signal('transparent');
  protected readonly glyphs = TOOL_GLYPHS;
  protected readonly hex = computed(() => {
    const match = this.swatch().match(/(\d+), (\d+), (\d+)/);
    if (!match) return 'Pick a colour';
    return (
      '#' +
      match
        .slice(1, 4)
        .map((part) => Number(part).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  });
  protected readonly glyph = computed(() => {
    const tool = this.state.tool();
    if (tool === 'select' && this.over() === 'link') return 'link';
    return tool;
  });
  protected readonly label = computed(() => {
    if (this.state.tool() === 'picker') return this.hex();
    if (this.state.tool() === 'pen') return 'Draw';
    if (this.state.tool() === 'hand') return this.pressed() ? 'Panning' : 'Drag the canvas';
    return 'You';
  });

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view || !view.matchMedia('(pointer: fine)').matches) return;
      this.enabled.set(true);
      this.document.documentElement.classList.add('art-cursor');
      let x = 0;
      let y = 0;
      let drawnX = 0;
      let drawnY = 0;
      let frame = 0;
      const draw = () => {
        drawnX += (x - drawnX) * 0.32;
        drawnY += (y - drawnY) * 0.32;
        const dx = x - drawnX;
        this.pointer().nativeElement.style.transform = `translate(${drawnX.toFixed(1)}px, ${drawnY.toFixed(1)}px) rotate(${Math.max(-12, Math.min(12, dx * 0.6)).toFixed(1)}deg)`;
        frame = Math.abs(x - drawnX) + Math.abs(y - drawnY) > 0.2 ? view.requestAnimationFrame(draw) : 0;
      };
      const move = (event: PointerEvent) => {
        x = event.clientX;
        y = event.clientY;
        if (this.hidden()) {
          drawnX = x;
          drawnY = y;
        }
        this.hidden.set(false);
        if (!frame) frame = view.requestAnimationFrame(draw);
        const target = event.target as HTMLElement | null;
        const text = target?.closest('input, textarea, [contenteditable]');
        const link = target?.closest(
          'a, button, [role="button"], [role="slider"], [role="switch"], [role="radio"], [role="checkbox"], [role="treeitem"], canvas, label',
        );
        this.over.set(text ? 'text' : link ? 'link' : 'none');
        if (this.state.tool() === 'picker' && target) this.swatch.set(this.colourUnder(target));
      };
      const leave = () => this.hidden.set(true);
      const down = () => this.pressed.set(true);
      const up = () => this.pressed.set(false);
      view.addEventListener('pointermove', move, { passive: true });
      this.document.addEventListener('pointerleave', leave);
      view.addEventListener('pointerdown', down);
      view.addEventListener('pointerup', up);
      this.destroyRef.onDestroy(() => {
        this.document.documentElement.classList.remove('art-cursor');
        view.removeEventListener('pointermove', move);
        this.document.removeEventListener('pointerleave', leave);
        view.removeEventListener('pointerdown', down);
        view.removeEventListener('pointerup', up);
      });
    });
  }

  private colourUnder(target: HTMLElement): string {
    const view = this.document.defaultView;
    let node: HTMLElement | null = target;
    while (node && view) {
      const style = view.getComputedStyle(node);
      const background = style.backgroundColor;
      if (background && !/rgba\(.+, 0\)|transparent/.test(background)) return background;
      node = node.parentElement;
    }
    return 'transparent';
  }
}
