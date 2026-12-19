import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EDITOR_CHAPTERS, EDITOR_TOOLS, EditorStateService, TOOL_GLYPHS } from '@artboard-pages/shared/editor';
import { TxSlider } from '@tectra-ng/ui/slider';
import { TxTooltip } from '@tectra-ng/ui/tooltip';
import { TIMELINE_TICKS } from '../../data/shell.data';

@Component({
  selector: 'art-timeline-bar',
  imports: [FormsModule, TxSlider, TxTooltip],
  templateUrl: './timeline-bar.component.html',
  styleUrl: './timeline-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'art-panel', '(click)': '$event.stopPropagation()' },
})
export class TimelineBarComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly chapters = EDITOR_CHAPTERS;
  protected readonly tools = EDITOR_TOOLS;
  protected readonly glyphs = TOOL_GLYPHS;
  protected readonly ticks = Array.from({ length: TIMELINE_TICKS }, (_, index) => index);
  protected readonly percent = computed(() => Math.round(this.state.progress() * 100));
  protected readonly scrub = computed(() => Math.round(this.state.progress() * 1000));
  protected readonly ring = computed(() => 62.8 * (1 - this.state.progress()));

  protected onScrub(value: unknown): void {
    if (typeof value === 'number') this.state.toProgress(value / 1000);
  }
}
