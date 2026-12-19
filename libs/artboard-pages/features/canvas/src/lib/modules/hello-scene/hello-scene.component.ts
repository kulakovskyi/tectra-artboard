import { FormsModule } from '@angular/forms';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ArtLayerDirective, EDITOR_DOCS_URL, EDITOR_REPOSITORY_URL, EditorStateService, smooth } from '@artboard-pages/shared/editor';
import { TxToggleSwitch } from '@tectra-ng/ui/toggle-switch';
import { CANVAS_FACTS, CANVAS_RIBBON_BOTTOM, CANVAS_RIBBON_TOP } from '../../data/canvas.data';
import { MascotStageComponent } from '../mascot-stage/mascot-stage.component';

@Component({
  selector: 'art-hello-scene',
  imports: [FormsModule, ArtLayerDirective, MascotStageComponent, TxToggleSwitch],
  templateUrl: './hello-scene.component.html',
  styleUrl: './hello-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--inner]': 'page().read', '[style.--enter]': 'ready() ? 1 : 0' },
})
export class HelloSceneComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly docsUrl = EDITOR_DOCS_URL;
  protected readonly repositoryUrl = EDITOR_REPOSITORY_URL;
  protected readonly ribbonTop = Array.from({ length: 4 }, () => CANVAS_RIBBON_TOP).flat();
  protected readonly ribbonBottom = Array.from({ length: 6 }, () => CANVAS_RIBBON_BOTTOM).flat();

  protected readonly page = computed(() => this.state.pages()[0]);
  protected readonly ready = signal(false);
  protected readonly headlineLines = ['Buttons', 'are easy.'];
  protected readonly typed = computed(() => {
    const page = this.page();
    const total = this.headlineLines.join('').length;
    const count = page.phase === 'draft' ? Math.round(smooth(0.42, 0.7, page.intro) * total) : total;
    let left = count;
    return this.headlineLines.map((line) => {
      const part = line.slice(0, Math.max(0, left));
      left -= line.length;
      return part;
    });
  });
  protected readonly typing = computed(() => this.page().phase === 'draft' && this.page().intro < 0.72);
  protected readonly taste = computed(() => (this.ready() ? 1 : 0));
  protected readonly facts = computed(() => {
    const count = smooth(0.3, 0.7, this.page().read);
    return CANVAS_FACTS.map((fact) => ({ ...fact, shown: Math.round(fact.value * count) }));
  });
  protected readonly band = computed(() => smooth(0.72, 1, this.page().read));

  constructor() {
    afterNextRender(() => setTimeout(() => this.ready.set(true), 250));
    effect(() => {
      this.state.measureTick();
      const frame = this.state.measure('taste-switch');
      const height = this.state.boards()[0]?.height;
      if (!frame.w || !height) return;
      this.state.setOrigin(0, { x: (frame.x + frame.w / 2) / this.state.boardWidth(), y: (frame.y + frame.h / 2) / height });
    });
  }

  protected setTaste(value: unknown): void {
    this.state.tasteOn.set(value === true);
  }
}
