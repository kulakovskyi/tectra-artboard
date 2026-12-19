import { computed, Directive, ElementRef, inject, input, OnDestroy, OnInit } from '@angular/core';
import { EDITOR_LAYERS } from '../data/editor.data';
import { EditorStateService } from '../services/editor-state.service';

/** Marks an element of the artboard as a layer: hover shows its outline and name, a click selects it in the inspector. */
@Directive({
  selector: '[artLayer]',
  host: {
    class: 'art-layer',
    '[attr.data-layer-label]': 'label()',
    '(mouseenter)': 'state.hover(artLayer())',
    '(mouseleave)': 'state.hovered() === artLayer() && state.hover(null)',
    '(click)': 'onClick($event)',
  },
})
export class ArtLayerDirective implements OnInit, OnDestroy {
  protected readonly state = inject(EditorStateService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly artLayer = input.required<string>();

  protected readonly label = computed(() => EDITOR_LAYERS.find((layer) => layer.id === this.artLayer())?.label ?? this.artLayer());

  ngOnInit(): void {
    this.state.registerLayer(this.artLayer(), this.element.nativeElement);
  }

  ngOnDestroy(): void {
    this.state.unregisterLayer(this.artLayer());
  }

  protected onClick(event: MouseEvent): void {
    if (this.state.tool() !== 'select') return;
    event.stopPropagation();
    this.state.select(this.artLayer());
  }
}
