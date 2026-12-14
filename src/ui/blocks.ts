// 소유: C (ui-terminal)
import type { DocRenderer, ListEntry, OutputBlock } from '../types';

export interface BlockContext {
  docs: DocRenderer;
  dev: boolean;
  onEntryClick: (entry: ListEntry) => void;
}

export function renderBlock(block: OutputBlock, ctx: BlockContext): HTMLElement {
  void block;
  void ctx;
  throw new Error('TODO C: renderBlock');
}
