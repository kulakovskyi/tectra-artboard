import { booleanAttribute, ChangeDetectionStrategy, Component, computed, DOCUMENT, inject, input, signal } from '@angular/core';
import { EditorStateService } from '@artboard-pages/shared/editor';
import { Sticker, StickerOffset } from '../../types/canvas.interface';

@Component({
  selector: 'art-sticker-board',
  templateUrl: './sticker-board.component.html',
  styleUrl: './sticker-board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-shape]': 'stickers()[0]?.shape',
    '[style.--cols]': 'cols()',
    '[style.--rows]': 'rows()',
    '[class.board--timed]': 'timed()',
  },
})
export class StickerBoardComponent {
  private readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);

  readonly stickers = input.required<readonly Sticker[]>();
  readonly progress = input(0);
  readonly cols = input(4);
  readonly rows = input(2);
  readonly timed = input(false, { transform: booleanAttribute });

  protected readonly offsets = signal<Record<string, StickerOffset>>({});
  protected readonly dragging = signal<string | null>(null);
  protected readonly cells = computed(() => Array.from({ length: this.cols() * this.rows() }, (_, index) => index));
  protected readonly landed = computed(() => {
    const count = this.stickers().length;
    return Object.fromEntries(
      this.stickers().map((sticker, index) => [sticker.id, this.progress() > (index + 0.5) / (count + 0.5)]),
    ) as Record<string, boolean>;
  });

  protected grab(event: PointerEvent, sticker: Sticker): void {
    if (this.state.tool() !== 'select' || event.button !== 0 || !this.landed()[sticker.id]) return;
    event.preventDefault();
    event.stopPropagation();
    const view = this.document.defaultView;
    const start = { x: event.clientX, y: event.clientY };
    const base = this.offsets()[sticker.id] ?? { x: 0, y: 0 };
    this.dragging.set(sticker.id);
    const move = (next: PointerEvent) =>
      this.offsets.update((map) => ({ ...map, [sticker.id]: { x: base.x + next.clientX - start.x, y: base.y + next.clientY - start.y } }));
    const up = () => {
      this.dragging.set(null);
      view?.removeEventListener('pointermove', move);
      view?.removeEventListener('pointerup', up);
    };
    view?.addEventListener('pointermove', move);
    view?.addEventListener('pointerup', up);
  }
}
