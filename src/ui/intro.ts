// 소유: D (ui-theme)
import type { TerminalApi } from '../types';

/** PLAN §1-1. 끝나면 입력 활성화 상태로 돌려준다. */
export async function playIntro(term: TerminalApi, opts: { force?: boolean } = {}): Promise<void> {
  void opts;
  // 스텁: 애니메이션 없이 결과 상태만 만든다 (D 가 교체)
  term.run('help');
  term.setInputEnabled(true);
}
