// 소유: A (core-tree)
import type { DocMeta } from '../types';

export interface ParsedDoc {
  meta: Partial<DocMeta>;
  body: string;
}

type Scalar = string | number;
type Value = Scalar | Scalar[];

const FM_RE = /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;
const NUMBER_RE = /^-?\d+(?:\.\d+)?$/;

/** 따옴표 밖에서 공백 뒤에 오는 `#` 부터 주석으로 보고 잘라낸다. */
function stripComment(s: string): string {
  let quote: string | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) {
      return s.slice(0, i).trim();
    }
  }
  return s.trim();
}

function unquote(s: string): string | null {
  if (s.length >= 2 && (s[0] === '"' || s[0] === "'") && s[s.length - 1] === s[0]) {
    return s.slice(1, -1);
  }
  return null;
}

function parseScalar(raw: string): Scalar {
  const s = raw.trim();
  const q = unquote(s);
  if (q !== null) return q;
  if (NUMBER_RE.test(s)) return Number(s);
  return s;
}

/** `a, "b, c", d` 를 따옴표를 존중하며 쉼표로 나눈다. */
function splitArray(inner: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: string | null = null;
  for (const c of inner) {
    if (quote) {
      if (c === quote) quote = null;
      cur += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      cur += c;
    } else if (c === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter((x) => x !== '');
}

function parseValue(raw: string): Value {
  const s = stripComment(raw);
  if (s.startsWith('[') && s.endsWith(']')) {
    return splitArray(s.slice(1, -1)).map(parseScalar);
  }
  return parseScalar(s);
}

/** `---` 블록 파싱. 지원: 문자열, 숫자, 인라인 배열 [a, b], # 주석. 외부 라이브러리 금지. */
export function parseFrontmatter(raw: string): ParsedDoc {
  const m = FM_RE.exec(raw);
  if (!m) return { meta: {}, body: raw };

  const meta: Record<string, unknown> = {};
  for (const line of (m[1] ?? "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    if (!/^[A-Za-z_][\w-]*$/.test(key)) continue;
    meta[key] = parseValue(line.slice(idx + 1));
  }

  const body = raw.slice(m[0].length).replace(/^(?:[ \t]*\r?\n)+/, '');
  return { meta: meta as Partial<DocMeta>, body };
}
