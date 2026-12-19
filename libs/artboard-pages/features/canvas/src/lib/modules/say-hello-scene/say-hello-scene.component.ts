import { ChangeDetectionStrategy, Component, computed, DOCUMENT, inject, signal } from '@angular/core';
import { ArtLayerDirective, EDITOR_DOCS_URL, EditorStateService, smooth } from '@artboard-pages/shared/editor';
import { TxConfetti } from '@tectra-ng/blocks/confetti';
import { TxIcon } from '@tectra-ng/icons';
import { CANVAS_INSTALL, NEWS_DATE, NEWS_LINKS, NEWS_NOTICES, NEWS_WANTED } from '../../data/canvas.data';

@Component({
  selector: 'art-say-hello-scene',
  imports: [ArtLayerDirective, TxConfetti, TxIcon],
  templateUrl: './say-hello-scene.component.html',
  styleUrl: './say-hello-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--circle]': 'circle()',
    '[style.--note]': 'note()',
  },
})
export class SayHelloSceneComponent {
  protected readonly state = inject(EditorStateService);
  private readonly document = inject(DOCUMENT);

  protected readonly install = CANVAS_INSTALL;
  protected readonly docsUrl = EDITOR_DOCS_URL;
  protected readonly wanted = NEWS_WANTED;
  protected readonly notices = NEWS_NOTICES;
  protected readonly links = NEWS_LINKS;
  protected readonly date = NEWS_DATE;
  protected readonly bursts = signal<number[]>([]);
  protected readonly copied = signal(false);

  protected readonly play = computed(() => this.state.pins()['paper'] ?? 0);
  protected readonly circle = computed(() => smooth(0.05, 0.35, this.play()));
  protected readonly note = computed(() => smooth(0.35, 0.45, this.play()));
  protected readonly stamped = computed(() => this.play() > 0.5);
  protected readonly walked = computed(() => this.play() > 0.68);

  protected async copy(): Promise<void> {
    await this.document.defaultView?.navigator.clipboard?.writeText(CANVAS_INSTALL).catch(() => undefined);
    this.copied.set(true);
    const id = Date.now();
    this.bursts.update((list) => [...list, id]);
    this.document.defaultView?.setTimeout(() => this.bursts.update((list) => list.filter((item) => item !== id)), 1600);
    this.document.defaultView?.setTimeout(() => this.copied.set(false), 1800);
  }
}
