import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorStateService, smooth } from '@artboard-pages/shared/editor';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';

@Component({
  selector: 'art-taste-flyer',
  imports: [FormsModule, TxToggleSwitch],
  templateUrl: './taste-flyer.component.html',
  styleUrl: './taste-flyer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.flyer--gone]': 'gone()',
    '[style.transform]': 'transform()',
  },
})
export class TasteFlyerComponent {
  private readonly state = inject(EditorStateService);

  private readonly page = computed(() => this.state.pages()[0]);
  private readonly flight = computed(() => (this.page().phase === 'draft' ? smooth(0.06, 0.28, this.page().intro) : 1));
  protected readonly on = computed(() => this.page().phase !== 'draft' || this.page().intro > 0.29);
  protected readonly gone = computed(() => this.page().phase !== 'draft' || this.page().intro > 0.33);
  protected readonly label = computed(() => (this.on() ? 'placed' : this.flight() > 0.02 ? 'flying' : 'waiting'));
  protected readonly transform = computed(() => {
    const width = this.state.boardWidth();
    const origin = this.state.sweepOrigin()[0];
    const height = this.state.boards()[0]?.height ?? 1400;
    const t = this.flight();
    const startX = width + 90;
    const startY = 90;
    const endX = origin.x * width;
    const endY = origin.y * height;
    const x = startX + (endX - startX) * t;
    const y = startY + (endY - startY) * t - Math.sin(Math.PI * t) * 90;
    const tilt = (1 - t) * 8 - Math.sin(Math.PI * t) * 10;
    return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${(1.15 - t * 0.15).toFixed(3)})`;
  });
}
