import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EDITOR_DOCS_URL, EditorStateService, smooth } from '@artboard-pages/shared/editor';
import { BACK_TO_WORK_TITLE } from '../../data/canvas.data';

@Component({
  selector: 'art-finale',
  templateUrl: './finale.component.html',
  styleUrl: './finale.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.finale--on]': 'shown() > 0.01',
    '[style.--shown]': 'shown()',
    '[style.--rise]': 'rise()',
  },
})
export class FinaleComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly docsUrl = EDITOR_DOCS_URL;
  protected readonly title = [...BACK_TO_WORK_TITLE].map((char, index) => ({ char, index }));
  protected readonly sparks = Array.from({ length: 22 }, (_, index) => index);

  protected readonly shown = computed(() => smooth(0, 0.18, this.state.finale()));
  protected readonly rise = computed(() => smooth(0.15, 0.6, this.state.finale()));

  protected backToTop(): void {
    this.state.toChapter('hello');
  }
}
