// 소유: D (ui-theme)
import type { TerminalApi } from '../types';

export const INTRO_TEXT = 'HELLO WORLD';
export const INTRO_COMMAND = 'ls';
export const INTRO_CHAR_DELAY_MS = 60;
export const INTRO_HOLD_MS = 1000;
export const INTRO_STORAGE_KEY = 'portfolio:intro-played';

/**
 * PLAN §1-1 (PLAN-2 §2-1 로 대체: 1초 대기 후 ls). 끝나면 입력 활성화 상태로 돌려준다.
 *
 * 재생: 입력 끔 → HELLO WORLD 타이핑 → 1초 대기(C 가 줄 끝 커서를 깜빡임) → 입력 켬 → ls 타이핑·실행
 * 건너뛰기(keydown/pointerdown) 또는 재방문·reduced-motion: HELLO WORLD + ls 실행 결과 상태로 바로 간다.
 * `opts.force` 면 재방문·reduced-motion 과 관계없이 재생한다.
 */
export async function playIntro(term: TerminalApi, opts: { force?: boolean } = {}): Promise<void> {
  const animate = opts.force === true || (isFirstVisit() && !prefersReducedMotion());
  markPlayed();

  if (!animate) {
    term.setInputEnabled(true);
    await term.typeLine(INTRO_TEXT, 0);
    term.run(INTRO_COMMAND);
    return;
  }

  const skip = listenForSkip();
  try {
    term.setInputEnabled(false);

    // 타이핑 중에 건너뛰면 남은 글자는 typeLine 이 자기 줄에 마저 채운다 (출력 블록은 하나뿐).
    const typing = term.typeLine(INTRO_TEXT, INTRO_CHAR_DELAY_MS);
    typing.catch(() => {});
    await Promise.race([typing, skip.promise]);
    if (!skip.skipped) await skip.wait(INTRO_HOLD_MS);

    term.setInputEnabled(true);

    if (skip.skipped) {
      term.run(INTRO_COMMAND);
      return;
    }
    // 여기부터는 typeCommand 가 ls 를 직접 실행하므로 건너뛰기를 받지 않는다 (중복 실행 방지).
    skip.dispose();
    await term.typeCommand(INTRO_COMMAND);
  } finally {
    skip.dispose();
  }
}

interface SkipSignal {
  readonly skipped: boolean;
  /** 건너뛰기가 일어나면 resolve */
  readonly promise: Promise<void>;
  /** ms 가 지나거나 건너뛰기가 일어나면 resolve (타이머는 정리) */
  wait(ms: number): Promise<void>;
  dispose(): void;
}

function listenForSkip(): SkipSignal {
  let skipped = false;
  let resolveSkip!: () => void;
  const promise = new Promise<void>((resolve) => {
    resolveSkip = resolve;
  });
  const events = ['keydown', 'pointerdown'] as const;
  const onSkip = (): void => {
    if (skipped) return;
    skipped = true;
    dispose();
    resolveSkip();
  };
  const dispose = (): void => {
    for (const type of events) window.removeEventListener(type, onSkip, true);
  };
  for (const type of events) window.addEventListener(type, onSkip, true);

  return {
    get skipped() {
      return skipped;
    },
    promise,
    wait(ms) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const done = new Promise<void>((resolve) => {
        timer = setTimeout(resolve, ms);
      });
      return Promise.race([done, promise]).finally(() => clearTimeout(timer));
    },
    dispose,
  };
}

function isFirstVisit(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === null;
  } catch {
    return true;
  }
}

function markPlayed(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    /* 저장소를 못 쓰면 매번 첫 방문으로 본다 */
  }
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
