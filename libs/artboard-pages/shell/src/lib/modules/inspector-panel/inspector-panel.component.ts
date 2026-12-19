import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  EDITOR_ACCENTS,
  EDITOR_CHAPTERS,
  EDITOR_DOCS_URL,
  EDITOR_MODES,
  EDITOR_STYLES,
  EditorMode,
  EditorStateService,
  EditorStyle,
} from '@artboard-pages/shared/editor';
import { TxIcon } from '@tectra-ng/icons';
import { TectraPrimary } from '@tectra-ng/themes';
import { TxAvatar, TxAvatarGroup } from '@tectra-ng/ui/avatar';
import { TxButton } from '@tectra-ng/ui/button';
import { TxColorSwatches } from '@tectra-ng/ui/color-swatches';
import { TxInputNumber } from '@tectra-ng/ui/input-number';
import { TxSelectButton } from '@tectra-ng/ui/select-button';
import { TxTag } from '@tectra-ng/ui/tag';

@Component({
  selector: 'art-inspector-panel',
  imports: [FormsModule, TxAvatar, TxAvatarGroup, TxButton, TxColorSwatches, TxIcon, TxInputNumber, TxSelectButton, TxTag],
  templateUrl: './inspector-panel.component.html',
  styleUrl: './inspector-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'art-panel', '(click)': '$event.stopPropagation()' },
})
export class InspectorPanelComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly docsUrl = EDITOR_DOCS_URL;
  protected readonly styles = EDITOR_STYLES;
  protected readonly modes = EDITOR_MODES;
  protected readonly accents = EDITOR_ACCENTS.map((accent) => ({ value: accent.value, color: accent.color, label: accent.label }));

  protected readonly layerChapter = computed(
    () => EDITOR_CHAPTERS.find((chapter) => chapter.id === this.state.inspected().chapter)?.label ?? '',
  );
  protected readonly zoom = computed(() => Math.round((this.state.story()?.camera.scale ?? 1) * 100));
  protected readonly font = computed(() => {
    const font = this.state.inspected().font;
    if (!font) return null;
    const [family, ...rest] = font.split(' · ');
    return { family, rest: rest.join(' · ') };
  });
  protected readonly position = computed(() => {
    const frame = this.state.frame();
    return [
      { axis: 'X', value: frame.x },
      { axis: 'Y', value: frame.y },
      { axis: 'W', value: frame.w },
      { axis: 'H', value: frame.h },
    ];
  });

  protected setAccent(value: unknown): void {
    if (typeof value === 'string') this.state.setAccent(value as TectraPrimary);
  }

  protected setStyle(value: unknown): void {
    if (typeof value === 'string') this.state.setStyle(value as EditorStyle);
  }

  protected setMode(value: unknown): void {
    if (value === 'light' || value === 'dark') this.state.setMode(value as EditorMode);
  }

  protected setLayerState(value: unknown): void {
    if (typeof value === 'string') this.state.setLayerState(value);
  }
}
