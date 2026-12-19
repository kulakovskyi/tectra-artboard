import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ArtLayerDirective, EDITOR_LAYERS, EditorStateService } from '@artboard-pages/shared/editor';
import { TxAvatar, TxAvatarGroup } from '@tectra-ng/ui/avatar';
import { TxButton } from '@tectra-ng/ui/button';
import { TxChip } from '@tectra-ng/ui/chip';
import { TxInput } from '@tectra-ng/ui/input';
import { TxKnob } from '@tectra-ng/ui/knob';
import { TxPassword } from '@tectra-ng/ui/password';
import { TxProgressBar } from '@tectra-ng/ui/progress-bar';
import { TxRating } from '@tectra-ng/ui/rating';
import { TxSelectButton } from '@tectra-ng/ui/select-button';
import { TxSkeleton } from '@tectra-ng/ui/skeleton';
import { TxSlider } from '@tectra-ng/ui/slider';
import { TxTag } from '@tectra-ng/ui/tag';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { BUILD_STICKERS, CANVAS_COMMANDS, CANVAS_PERIODS, CANVAS_SKILLS, CANVAS_TEAM } from '../../data/canvas.data';
import { FamilyCarouselComponent } from '../family-carousel/family-carousel.component';
import { StickerBoardComponent } from '../sticker-board/sticker-board.component';
import { SplitTextComponent } from '../split-text/split-text.component';

@Component({
  selector: 'art-build-scene',
  imports: [
    FormsModule,
    ArtLayerDirective,
    SplitTextComponent,
    FamilyCarouselComponent,
    StickerBoardComponent,
    TxAvatar,
    TxAvatarGroup,
    TxButton,
    TxChip,
    TxInput,
    TxKnob,
    TxPassword,
    TxProgressBar,
    TxRating,
    TxSelectButton,
    TxSkeleton,
    TxSlider,
    TxTag,
    TxToggleSwitch,
  ],
  templateUrl: './build-scene.component.html',
  styleUrl: './build-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BuildSceneComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly periods = CANVAS_PERIODS;
  protected readonly team = CANVAS_TEAM;
  protected readonly skills = CANVAS_SKILLS;
  protected readonly commands = CANVAS_COMMANDS;
  protected readonly volume = signal(62);
  protected readonly stickers = BUILD_STICKERS;
  protected readonly cards = EDITOR_LAYERS.filter((layer) => layer.parent === 'bento').map((layer) => layer.id);

  protected readonly title = computed(() => (this.state.swept()[1] ? 1 : 0));
  protected readonly families = computed(() => this.state.pins()['families'] ?? 0);
  protected readonly built = computed(() => {
    const progress = this.state.pins()['build'] ?? 0;
    return Object.fromEntries(this.cards.map((id) => [id, this.state.isBuilt(id, progress)])) as Record<string, boolean>;
  });
  protected readonly stickerProgress = computed(() => this.state.pins()['stickers'] ?? 0);
  protected readonly count = computed(() => Object.values(this.built()).filter(Boolean).length);
  protected readonly building = computed(() => this.cards.find((id) => !this.built()[id]) ?? null);
  protected readonly peer = computed(() => {
    this.state.measureTick();
    const id = this.building() ?? this.cards[this.cards.length - 1];
    const frame = this.state.measure(id);
    const grid = this.state.measure('bento');
    const label = EDITOR_LAYERS.find((layer) => layer.id === id)?.label ?? '';
    return {
      x: frame.x - grid.x + frame.w * 0.62,
      y: frame.y - grid.y + frame.h * 0.45,
      label: this.building() ? `building ${label}` : 'all built',
    };
  });
}
