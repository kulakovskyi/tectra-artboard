import { ChangeDetectionStrategy, Component, DOCUMENT, inject, signal } from '@angular/core';
import { EditorStateService } from '@artboard-pages/shared/editor';
import { PEN_FADE_MS } from '../../data/shell.data';
import { PenStroke } from '../../types/shell.interface';

@Component({
  selector: 'art-pen-layer',
  templateUrl: './pen-layer.component.html',
  styleUrl: './pen-layer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.pen--active]': 'state.tool() === "pen" || state.tool() === "picker"',
    '(pointerdown)': 'start($event)',
  },
})
export class PenLayerComponent {
  protected readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);
  private next = 0;

  protected readonly strokes = signal<PenStroke[]>([]);

  protected start(event: PointerEvent): void {
    if (this.state.tool() === 'picker') {
      this.pick(event);
      return;
    }
    if (this.state.tool() !== 'pen') return;
    event.preventDefault();
    const view = this.document.defaultView;
    const id = this.next++;
    const points: [number, number][] = [[event.clientX, event.clientY]];
    this.strokes.update((list) => [...list, { id, path: this.path(points), fading: false }]);
    const move = (next: PointerEvent) => {
      points.push([next.clientX, next.clientY]);
      const path = this.path(points);
      this.strokes.update((list) => list.map((stroke) => (stroke.id === id ? { ...stroke, path } : stroke)));
    };
    const up = () => {
      view?.removeEventListener('pointermove', move);
      view?.removeEventListener('pointerup', up);
      view?.setTimeout(
        () => this.strokes.update((list) => list.map((stroke) => (stroke.id === id ? { ...stroke, fading: true } : stroke))),
        PEN_FADE_MS,
      );
      view?.setTimeout(() => this.strokes.update((list) => list.filter((stroke) => stroke.id !== id)), PEN_FADE_MS + 900);
    };
    view?.addEventListener('pointermove', move);
    view?.addEventListener('pointerup', up);
  }

  private pick(event: PointerEvent): void {
    const view = this.document.defaultView;
    const layers = this.document.elementsFromPoint(event.clientX, event.clientY);
    for (const element of layers) {
      if (element.closest('art-pen-layer, art-cursor-layer')) continue;
      const style = view?.getComputedStyle(element);
      const colour = style?.backgroundColor ?? '';
      const match = colour.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/);
      if (match && (match[4] === undefined || Number(match[4]) > 0.3)) {
        const rgb = [Number(match[1]), Number(match[2]), Number(match[3])] as const;
        const spread = Math.max(...rgb) - Math.min(...rgb);
        if (spread > 40) {
          this.state.pickColor(rgb);
          return;
        }
      }
    }
  }

  private path(points: [number, number][]): string {
    if (points.length < 3) return `M${points[0][0]} ${points[0][1]} L${points.at(-1)?.[0]} ${points.at(-1)?.[1]}`;
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let index = 1; index < points.length - 1; index++) {
      const [x, y] = points[index];
      const [nx, ny] = points[index + 1];
      d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
    }
    return d;
  }
}
