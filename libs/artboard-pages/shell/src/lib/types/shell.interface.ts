import { EditorChapterId } from '@artboard-pages/shared/editor';
import { TxTreeNode } from '@tectra-ng/ui/tree';

/** A row of the layers tree. */
export type LayerNode = TxTreeNode<EditorChapterId>;

/** One stroke drawn with the pen. */
export interface PenStroke {
  id: number;
  path: string;
  fading: boolean;
}
