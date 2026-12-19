import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PRINCIPLES } from '../../data/canvas.data';

@Component({
  selector: 'art-principle-stack',
  templateUrl: './principle-stack.component.html',
  styleUrl: './principle-stack.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrincipleStackComponent {
  readonly progress = input(0);

  protected readonly principles = PRINCIPLES;
  protected readonly arrived = computed(() => this.principles.map((_, index) => this.progress() > 0.08 + index * 0.28));
}
