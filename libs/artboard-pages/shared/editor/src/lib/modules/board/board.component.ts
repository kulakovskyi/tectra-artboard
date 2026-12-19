import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { EDITOR_CHAPTERS } from '../../data/editor.data';
import { BOARD_GAP } from '../../data/story.data';
import { smooth } from '../../functions/scene.function';
import { EditorStateService } from '../../services/editor-state.service';
import { BoardPin } from '../../types/editor.interface';
import { SelectionBoxComponent } from '../selection-box/selection-box.component';

@Component({
  selector: 'art-board',
  imports: [SelectionBoxComponent],
  templateUrl: './board.component.html',
  styleUrl: './board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'board',
    '[class.board--active]': 'active()',
    '[class.board--draft]': '!swept()',
    '[class.board--progressive]': 'progressive() < 1',
    '[style.--r]': 'progressive()',
    '[style.--rpx]': 'radius() + "px"',
    '[class.board--sweeping]': 'sweeping()',
    '[class.board--leaving]': 'page().phase === "leave"',
    '[style.left.px]': 'index() * (state.boardWidth() + gap)',
    '[style.width.px]': 'state.boardWidth()',
    '[style.--ox]': 'origin().x * 100 + "%"',
    '[style.--oy]': 'origin().y * 100 + "%"',
    '[attr.data-board]': 'index()',
    '[attr.aria-hidden]': 'active() ? null : "true"',
    '[attr.inert]': 'active() ? null : ""',
  },
})
export class BoardComponent {
  protected readonly state = inject(EditorStateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  readonly index = input.required<number>();

  protected readonly gap = BOARD_GAP;
  protected readonly chapter = computed(() => EDITOR_CHAPTERS[this.index()]);
  protected readonly page = computed(() => this.state.pages()[this.index()]);
  protected readonly active = computed(() => this.state.activeIndex() === this.index());
  protected readonly swept = computed(() => this.state.swept()[this.index()]);
  protected readonly origin = computed(() => this.state.sweepOrigin()[this.index()]);
  protected readonly height = signal(0);
  protected readonly progressive = computed(() => {
    if (this.index() !== 0) return 1;
    const page = this.page();
    return page.phase === 'draft' ? smooth(0.3, 0.74, page.intro) : 1;
  });
  protected readonly radius = computed(() => Math.round(this.progressive() * Math.max(this.state.boardWidth(), this.height()) * 1.45));
  protected readonly sweeping = signal(false);

  constructor() {
    let wasSwept: boolean | null = null;
    effect(() => {
      const swept = this.swept();
      if (swept && wasSwept === false && this.index() !== 0) {
        this.sweeping.set(true);
        setTimeout(() => this.sweeping.set(false), 1100);
      }
      wasSwept = swept;
    });
    effect(() => {
      if (this.page().phase === 'before') this.state.resetSwept(this.index());
    });
    afterNextRender(() => {
      const measure = () => {
        const content = this.content().nativeElement;
        const pins: BoardPin[] = [...content.querySelectorAll<HTMLElement>('[data-pin]')].map((element) => {
          let y = 0;
          let node: HTMLElement | null = element;
          while (node && node !== content) {
            y += node.offsetTop;
            node = node.offsetParent as HTMLElement | null;
          }
          return { id: element.dataset['pin'] ?? '', y: y + element.offsetHeight / 2, hold: Number(element.dataset['hold'] ?? 1) };
        });
        this.height.set(content.offsetHeight);
        this.state.registerBoard(this.index(), { height: content.offsetHeight, pins });
        this.state.measureTick.update((tick) => tick + 1);
      };
      const resize = new ResizeObserver(measure);
      resize.observe(this.content().nativeElement);
      this.destroyRef.onDestroy(() => resize.disconnect());
    });
  }
}
