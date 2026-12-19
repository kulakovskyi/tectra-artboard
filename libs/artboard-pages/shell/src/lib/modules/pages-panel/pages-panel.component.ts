import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { EDITOR_CHAPTERS, EditorStateService } from '@artboard-pages/shared/editor';
import { TxMascot } from '@tectra-ng/blocks/mascot';
import { TxTag } from '@tectra-ng/ui/tag';
import { TxTree, TxTreeSelection } from '@tectra-ng/ui/tree';
import { LayerNode } from '../../types/shell.interface';

@Component({
  selector: 'art-pages-panel',
  imports: [TxMascot, TxTag, TxTree],
  templateUrl: './pages-panel.component.html',
  styleUrl: './pages-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'art-panel', '(click)': '$event.stopPropagation()' },
})
export class PagesPanelComponent {
  protected readonly state = inject(EditorStateService);
  protected readonly chapters = EDITOR_CHAPTERS;

  protected readonly nodes = computed<LayerNode[]>(() => {
    const layers = this.state.chapterLayers();
    return layers
      .filter((layer) => !layer.parent)
      .map((root) => ({
        key: root.id,
        label: root.label,
        icon: root.icon,
        children: layers
          .filter((layer) => layer.parent === root.id)
          .map((child) => ({ key: child.id, label: child.label, icon: child.icon })),
      }));
  });
  protected readonly expanded = computed(() => this.nodes().map((node) => node.key));
  protected readonly selection = computed<LayerNode | null>(() => {
    const id = this.state.selected();
    for (const node of this.nodes()) {
      if (node.key === id) return node;
      const child = node.children?.find((item) => item.key === id);
      if (child) return child;
    }
    return null;
  });

  protected onSelect(selection: TxTreeSelection<unknown>): void {
    const node = Array.isArray(selection) ? selection[0] : selection;
    this.state.select(node && 'key' in node ? (node as LayerNode).key : null);
  }
}
