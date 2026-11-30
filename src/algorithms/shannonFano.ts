/** Shannon–Fano on literal Unicode code points, not graphemes or UTF-8 bytes. */
export type FanoIssue = 'length' | 'alphabet' | 'binary' | 'incomplete' | 'path';
export class FanoError extends Error {
  constructor(public readonly issue: FanoIssue) {
    super(issue);
  }
}
export type FanoSymbol = { symbol: string; count: number; probability: number; code: string };
export type FanoNode = {
  prefix: string;
  start: number;
  end: number;
  weight: number;
  createdAt: number;
  symbol?: string;
  left?: FanoNode;
  right?: FanoNode;
};
export type FanoStep = {
  prefix: string;
  left: string[];
  right: string[];
  leftWeight: number;
  rightWeight: number;
  split: number;
};
export function buildShannonFano(text: string) {
  const symbols = Array.from(text);
  if (symbols.length > 2048) throw new FanoError('length');
  const counts = new Map<string, number>();
  for (const s of symbols) counts.set(s, (counts.get(s) ?? 0) + 1);
  if (counts.size > 32) throw new FanoError('alphabet');
  const rows: FanoSymbol[] = [...counts]
    .map(([symbol, count]) => ({ symbol, count, probability: count / symbols.length, code: '' }))
    .sort((a, b) => b.count - a.count || a.symbol.codePointAt(0)! - b.symbol.codePointAt(0)!);
  const steps: FanoStep[] = [];
  function build(start: number, end: number, prefix: string, createdAt: number): FanoNode {
    const weight = rows.slice(start, end).reduce((s, r) => s + r.count, 0);
    const node: FanoNode = { start, end, prefix, weight, createdAt };
    if (end - start === 1) {
      node.symbol = rows[start].symbol;
      rows[start].code = prefix || '0';
      return node;
    }
    let accumulated = 0,
      best = Infinity,
      split = start + 1;
    for (let k = start + 1; k < end; k++) {
      accumulated += rows[k - 1].count;
      const difference = Math.abs(weight - 2 * accumulated);
      if (difference < best) {
        best = difference;
        split = k;
      }
    }
    const leftWeight = rows.slice(start, split).reduce((s, r) => s + r.count, 0);
    steps.push({
      prefix,
      left: rows.slice(start, split).map((r) => r.symbol),
      right: rows.slice(split, end).map((r) => r.symbol),
      leftWeight,
      rightWeight: weight - leftWeight,
      split,
    });
    const step = steps.length;
    node.left = build(start, split, prefix + '0', step);
    node.right = build(split, end, prefix + '1', step);
    return node;
  }
  const root = rows.length ? build(0, rows.length, '', 0) : null;
  const codes = new Map(rows.map((r) => [r.symbol, r.code]));
  const encoded = symbols.map((s) => codes.get(s)!).join('');
  const entropy = rows.reduce((s, r) => s - r.probability * Math.log2(r.probability), 0);
  const average = rows.reduce((s, r) => s + r.probability * r.code.length, 0);
  return {
    rows,
    steps,
    root,
    encoded,
    entropy,
    average,
    payloadBits: encoded.length,
    symbolCount: symbols.length,
  };
}
export function decodeShannonFano(bits: string, root: FanoNode | null): string {
  if (bits.length > 65536) throw new FanoError('length');
  if (/[^01]/.test(bits)) throw new FanoError('binary');
  if (!root) {
    if (bits) throw new FanoError('path');
    return '';
  }
  if (root.symbol !== undefined) {
    if (bits.includes('1')) throw new FanoError('path');
    return root.symbol.repeat(bits.length);
  }
  let node = root;
  const decoded: string[] = [];
  for (const bit of bits) {
    const next = bit === '0' ? node.left : node.right;
    if (!next) throw new FanoError('path');
    node = next;
    if (node.symbol !== undefined) {
      decoded.push(node.symbol);
      node = root;
    }
  }
  if (node !== root) throw new FanoError('incomplete');
  return decoded.join('');
}
export const pdfFanoText = 'AAAABBBBCCDDEFGH';
