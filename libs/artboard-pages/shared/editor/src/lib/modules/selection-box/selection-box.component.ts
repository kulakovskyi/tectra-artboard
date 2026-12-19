import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { EditorStateService } from '../../services/editor-state.service';
import { EditorChapterId } from '../../types/editor.interface';

@Component({
  selector: 'art-selection-box',
  templateUrl: './selection-box.component.html',
  styleUrl: './selection-box.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.box--on]': 'shown()',
    '[class.box--selected]': 'selected()',
    '[style.transform]': '"translate(" + frame().x + "px," + frame().y + "px)"',
    '[style.width.px]': 'frame().w',
    '[style.height.px]': 'frame().h',
  },
})
export class SelectionBoxComponent {
  private readonly state = inject(EditorStateService);

  readonly chapter = input.required<EditorChapterId>();

  protected readonly frame = computed(() => this.state.frame());
  protected readonly label = computed(() => this.state.inspected().label);
  protected readonly selected = computed(() => this.state.selected() === this.state.inspected().id);
  protected readonly shown = computed(
    () =>
      this.state.tool() === 'select' &&
      this.state.pages()[this.state.activeIndex()].phase === 'read' &&
      this.state.activeChapter() === this.chapter() &&
      this.state.inspected().chapter === this.chapter() &&
      (this.state.hovered() !== null || this.state.selected() !== null) &&
      this.frame().w > 0,
  );
  protected readonly size = computed(() => `${this.frame().w} × ${this.frame().h}`);
}
