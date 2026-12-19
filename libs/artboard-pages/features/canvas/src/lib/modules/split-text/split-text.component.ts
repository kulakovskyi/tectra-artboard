import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { splitText } from '../../functions/split-text.function';

@Component({
  selector: 'art-split-text',
  templateUrl: './split-text.component.html',
  styleUrl: './split-text.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--reveal]': 'reveal()', '[attr.aria-label]': 'label()' },
})
export class SplitTextComponent {
  readonly lines = input.required<readonly string[]>();
  readonly reveal = input(1);

  protected readonly split = computed(() => splitText(this.lines()));
  protected readonly label = computed(() => this.lines().join(' '));
}
