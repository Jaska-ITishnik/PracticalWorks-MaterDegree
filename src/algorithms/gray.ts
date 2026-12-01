/**
 * Reflected binary Gray code (PDF pp. 37–39). Pure functions.
 *
 * GRAY-01: order 0 is mathematically the one-element sequence containing the empty
 * word; the PDF's Python returns [] for n <= 0. We expose orders 1–10 only and
 * document the convention instead of choosing silently.
 */

export const maxOrder = 10;

export class GrayError extends Error {
  constructor(readonly issue: 'order' | 'value' | 'bits') {
    super(issue);
  }
}

const checkOrder = (n: number) => {
  if (!Number.isInteger(n) || n < 1 || n > maxOrder) throw new GrayError('order');
};

export type ReflectionStage = {
  order: number;
  previous: string[];
  /** previous with '0' prefixed (kept in order). */
  top: string[];
  /** previous reversed, with '1' prefixed. */
  bottom: string[];
  result: string[];
};

/** Construction stages G(1) … G(n): G(k) = 0·G(k−1) followed by 1·reverse(G(k−1)). */
export function reflectionStages(n: number): ReflectionStage[] {
  checkOrder(n);
  const stages: ReflectionStage[] = [];
  let current = [''];
  for (let order = 1; order <= n; order++) {
    const top = current.map((c) => '0' + c);
    const bottom = [...current].reverse().map((c) => '1' + c);
    stages.push({ order, previous: current, top, bottom, result: [...top, ...bottom] });
    current = [...top, ...bottom];
  }
  return stages;
}

export function graySequence(n: number): string[] {
  return reflectionStages(n)[n - 1].result;
}

const checkValue = (value: number, n: number) => {
  checkOrder(n);
  if (!Number.isInteger(value) || value < 0 || value >= 2 ** n) throw new GrayError('value');
};

/** G(b) = b XOR (b >> 1). */
export function toGray(value: number, n: number): number {
  checkValue(value, n);
  return value ^ (value >> 1);
}

/** Inverse: each binary bit is the XOR of all Gray bits from the top down to it. */
export function fromGray(gray: number, n: number): number {
  checkValue(gray, n);
  let value = 0;
  for (let shift = gray; shift; shift >>= 1) value ^= shift;
  return value;
}

export const bits = (value: number, n: number) => value.toString(2).padStart(n, '0');

export function parseBits(text: string, n: number): number {
  if (!/^[01]+$/.test(text) || text.length !== n) throw new GrayError('bits');
  return parseInt(text, 2);
}

/** Number of positions where two equal-length words differ. */
export function distance(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

/** Step-by-step XOR ladders for teaching. Bits are listed most significant first. */
export function toGrayLadder(value: number, n: number) {
  const b = bits(value, n);
  const shifted = bits(value >> 1, n);
  const g = bits(toGray(value, n), n);
  return { binary: b, shifted, gray: g };
}

export function fromGrayLadder(gray: number, n: number) {
  const g = bits(gray, n);
  const out: string[] = [];
  let running = 0;
  for (const c of g) {
    running ^= Number(c);
    out.push(String(running));
  }
  return { gray: g, binary: out.join(''), value: fromGray(gray, n) };
}
