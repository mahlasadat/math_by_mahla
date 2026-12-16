/**
 * Safe recursive-descent mathematical expression evaluator.
 * Supports: +, -, *, /, ^, %, parentheses, unary minus,
 * constants (pi, e), and functions (sin, cos, tan, asin, acos, atan,
 * sqrt, abs, ln, log, exp, floor, ceil, round).
 * Never uses eval() or Function().
 */

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  const cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\s+/g, '');

  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        numStr += cleaned[i++];
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error('عدد نامعتبر');
      tokens.push({ type: 'number', value: val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < cleaned.length && /[a-zA-Z0-9]/.test(cleaned[i])) {
        id += cleaned[i++];
      }
      tokens.push({ type: 'ident', value: id.toLowerCase() });
      continue;
    }

    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new Error(`کاراکتر ناشناخته: ${ch}`);
  }

  // Insert implicit multiplication: e.g., 2x -> 2*x, 2(x+1) -> 2*(x+1), )x -> )*x
  const normalized: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const curr = tokens[k];
    const prev = normalized[normalized.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'number' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && ['x', 'pi', 'e'].includes(prev.value));
      const currStartsValue =
        curr.type === 'lparen' || curr.type === 'ident' || curr.type === 'number';
      if (prevEndsValue && currStartsValue) {
        normalized.push({ type: 'op', value: '*' });
      }
    }
    normalized.push(curr);
  }

  return normalized;
}

export interface EvalOptions {
  x?: number;
  angleMode?: 'rad' | 'deg';
}

export function evaluateMathExpression(expr: string, options: EvalOptions = {}): number {
  const { x = 0, angleMode = 'rad' } = options;
  const tokens = tokenize(expr);
  if (tokens.length === 0) return Number.NaN;

  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (v: number) => (angleMode === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleMode === 'deg' ? (v * 180) / Math.PI : v);

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[*/%]$/)) {
      const op = (consume() as { type: 'op'; value: string }).value;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') left /= right;
      else left %= right;
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '^') {
      consume();
      const exponent = parsePower(); // right-associative
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const val = parseUnary();
      return t.value === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('عبارت ناقص است');

    if (t.type === 'number') {
      consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') throw new Error('پرانتز بسته نشده است');
      consume();
      return val;
    }

    if (t.type === 'ident') {
      consume();
      if (t.value === 'x') return x;
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;

      // Function call
      let arg: number;
      if (peek()?.type === 'lparen') {
        consume();
        arg = parseExpression();
        if (peek()?.type !== 'rparen') throw new Error('پرانتز تابع بسته نشده است');
        consume();
      } else {
        arg = parseUnary();
      }

      switch (t.value) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'cot':
          return 1 / Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'ln':
          return Math.log(arg);
        case 'log':
          return Math.log10(arg);
        case 'exp':
          return Math.exp(arg);
        case 'floor':
          return Math.floor(arg);
        case 'ceil':
          return Math.ceil(arg);
        case 'round':
          return Math.round(arg);
        default:
          throw new Error(`تابع ناشناخته: ${t.value}`);
      }
    }

    throw new Error('ساختار عبارت ریاضی نامعتبر است');
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error('عبارت اضافی در پایان فرمول وجود دارد');
  }
  return result;
}
