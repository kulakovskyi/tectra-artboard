import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  ArtLayerDirective,
  EDITOR_ACCENTS,
  EDITOR_MODES,
  EDITOR_STYLES,
  EditorMode,
  EditorStateService,
  EditorStyle,
} from '@artboard-pages/shared/editor';
import { TectraPrimary } from '@tectra-ng/themes';
import { TxAvatar } from '@tectra-ng/ui/avatar';
import { TxButton } from '@tectra-ng/ui/button';
import { TxColorSwatches } from '@tectra-ng/ui/color-swatches';
import { TxInput } from '@tectra-ng/ui/input';
import { TxProgressBar } from '@tectra-ng/ui/progress-bar';
import { TxSelectButton } from '@tectra-ng/ui/select-button';
import { TxTag } from '@tectra-ng/ui/tag';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { CANVAS_FAN, TASTE_STICKERS } from '../../data/canvas.data';
import { PrincipleStackComponent } from '../principle-stack/principle-stack.component';
import { ProcessSectionComponent } from '../process-section/process-section.component';
import { StickerBoardComponent } from '../sticker-board/sticker-board.component';
import { SplitTextComponent } from '../split-text/split-text.component';

@Component({
  selector: 'art-taste-scene',
  imports: [
    FormsModule,
    ArtLayerDirective,
    SplitTextComponent,
    PrincipleStackComponent,
    ProcessSectionComponent,
    StickerBoardComponent,
    TxAvatar,
    TxButton,
    TxColorSwatches,
    TxInput,
    TxProgressBar,
    TxSelectButton,
    TxTag,
    TxToggleSwitch,
  ],
  templateUrl: './taste-scene.component.html',
  styleUrl: './taste-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--fan]': 'fan()' },
})
export class TasteSceneComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly accents = EDITOR_ACCENTS.map((accent) => ({ value: accent.value, color: accent.color, label: accent.label }));
  protected readonly styles = EDITOR_STYLES;
  protected readonly modes = EDITOR_MODES;
  protected readonly cards = CANVAS_FAN;
  protected readonly lifted = signal<string | null>(null);
  protected readonly stickers = TASTE_STICKERS;

  protected readonly title = computed(() => (this.state.swept()[2] ? 1 : 0));
  protected readonly principles = computed(() => this.state.pins()['principles'] ?? 0);
  protected readonly process = computed(() => this.state.pins()['process'] ?? 0);
  protected readonly stickerProgress = computed(() => (this.title() ? 1 : 0));
  protected readonly fan = computed(() => this.state.pins()['fan'] ?? 0);

  protected setAccent(value: unknown): void {
    if (typeof value === 'string') this.state.setAccent(value as TectraPrimary);
  }

  protected setStyle(value: unknown): void {
    if (typeof value === 'string') this.state.setStyle(value as EditorStyle);
  }

  protected setMode(value: unknown): void {
    if (value === 'light' || value === 'dark') this.state.setMode(value as EditorMode);
  }

  protected setTaste(value: unknown): void {
    this.state.tasteOn.set(value === true);
  }
}
