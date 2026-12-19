import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TxMascot } from '@tectra-ng/blocks/mascot';
import { TxButton } from '@tectra-ng/ui/button';
import { TxInput } from '@tectra-ng/ui/input';
import { TxInputNumber } from '@tectra-ng/ui/input-number';
import { TxMessage } from '@tectra-ng/ui/message';
import { TxProgressBar } from '@tectra-ng/ui/progress-bar';
import { TxProgressSpinner } from '@tectra-ng/ui/progress-spinner';
import { TxRating } from '@tectra-ng/ui/rating';
import { TxSparkline } from '@tectra-ng/ui/sparkline';
import { TxTag } from '@tectra-ng/ui/tag';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { FAMILY_SLIDES } from '../../data/canvas.data';

@Component({
  selector: 'art-family-carousel',
  imports: [
    FormsModule,
    TxButton,
    TxInput,
    TxInputNumber,
    TxMascot,
    TxMessage,
    TxProgressBar,
    TxProgressSpinner,
    TxRating,
    TxSparkline,
    TxTag,
    TxToggleSwitch,
  ],
  templateUrl: './family-carousel.component.html',
  styleUrl: './family-carousel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--slide]': 'position()', '[style.background]': 'tint()' },
})
export class FamilyCarouselComponent {
  readonly progress = input(0);

  protected readonly slides = FAMILY_SLIDES;
  protected readonly position = computed(() => this.progress() * (this.slides.length - 1));
  protected readonly current = computed(() => Math.round(this.position()));
  protected readonly tint = computed(() => {
    const position = this.position();
    const from = Math.floor(position);
    const to = Math.min(this.slides.length - 1, from + 1);
    return `color-mix(in srgb, ${this.slides[from].tint}, ${this.slides[to].tint} ${Math.round((position - from) * 100)}%)`;
  });
  protected readonly trend = [12, 18, 14, 22, 19, 27, 31, 28, 36, 41];
}
