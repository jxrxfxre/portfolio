// 소유: A (core-tree)
import type { DocMeta } from '../types';

export interface ParsedDoc {
  meta: Partial<DocMeta>;
  body: string;
}

/** `---` 블록 파싱. 지원: 문자열, 숫자, 인라인 배열 [a, b], # 주석. 외부 라이브러리 금지. */
export function parseFrontmatter(raw: string): ParsedDoc {
  void raw;
  throw new Error('TODO A: parseFrontmatter');
}
