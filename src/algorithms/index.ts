/** Pure browser-local calculations. Error messages are stable localization keys. */
export class InputError extends Error {}
const fail = (key: string): never => {
  throw new InputError(key);
};
export function numbers(text: string, max = 128): number[] {
  const parts = text.trim().split(/[\s,;]+/);
  if (!text.trim() || parts.length > max) return fail('invalidNumbers');
  const values = parts.map(Number);
  if (values.some((v) => !Number.isFinite(v))) return fail('invalidNumbers');
  return values;
}
export function binary(text: string, max = 128, empty = false) {
  if ((!empty && !text) || text.length > max || /[^01]/.test(text)) fail('invalidBinary');
  return text;
}
export const bits = (v: number, n: number) => v.toString(2).padStart(n, '0');
export function adc(values: number[], width: number, min: number, max: number) {
  if (
    !Number.isInteger(width) ||
    width < 1 ||
    width > 12 ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    max <= min ||
    !values.length ||
    values.length > 128 ||
    values.some((x) => !Number.isFinite(x))
  )
    return fail('invalidRange');
  const levels = 2 ** width,
    step = (max - min) / (levels - 1);
  return {
    levels,
    step,
    rows: values.map((value) => {
      const clipped = Math.max(min, Math.min(max, value));
      const index = Math.round((clipped - min) / step);
      const quantized = min + index * step;
      return {
        value,
        index,
        quantized,
        error: quantized - value,
        clipped: clipped !== value,
        code: bits(index, width),
      };
    }),
  };
}
export function entropy(p: number[]) {
  if (
    !p.length ||
    p.length > 128 ||
    p.some((v) => !Number.isFinite(v) || v < 0) ||
    Math.abs(p.reduce((a, b) => a + b, 0) - 1) > 1e-8
  )
    return fail('invalidProbability');
  return -p.reduce((h, v) => h + (v === 0 ? 0 : v * Math.log2(v)), 0);
}
export function mutualInformation(x: string[], y: string[]) {
  if (!x.length || x.length !== y.length || x.length > 128) return fail('invalidPairs');
  const px = new Map<string, number>(),
    py = new Map<string, number>(),
    joint = new Map<string, { x: string; y: string; n: number }>();
  x.forEach((a, i) => {
    const b = y[i],
      key = JSON.stringify([a, b]);
    px.set(a, (px.get(a) || 0) + 1);
    py.set(b, (py.get(b) || 0) + 1);
    joint.set(key, { x: a, y: b, n: (joint.get(key)?.n || 0) + 1 });
  });
  const rows = [...joint.values()].map((v) => ({
    ...v,
    p: v.n / x.length,
    contribution: (v.n / x.length) * Math.log2((v.n * x.length) / (px.get(v.x)! * py.get(v.y)!)),
  }));
  return {
    value: Math.max(
      0,
      rows.reduce((a, b) => a + b.contribution, 0),
    ),
    rows,
  };
}
export type CodeNode = {
  weight: number;
  id: number;
  symbol?: string;
  left?: CodeNode;
  right?: CodeNode;
};
export type CodeStep = { left: string; right: string; weight: number; prefix?: string };
export function frequencies(text: string) {
  const chars = Array.from(text);
  if (!chars.length || chars.length > 512) return fail('invalidText');
  const map = new Map<string, number>();
  chars.forEach((c) => map.set(c, (map.get(c) || 0) + 1));
  if (map.size > 32) return fail('invalidText');
  return [...map].sort((a, b) => a[0].codePointAt(0)! - b[0].codePointAt(0)!);
}
export function coding(text: string, method: 'fano' | 'huffman') {
  const freq = frequencies(text),
    codes: Record<string, string> = Object.create(null),
    steps: CodeStep[] = [];
  let serial = 0;
  const leaves = freq.map(([symbol, weight]) => ({ symbol, weight, id: serial++ }) as CodeNode);
  let root: CodeNode;
  const label = (n: CodeNode): string => n.symbol ?? `(${n.weight})`;
  if (method === 'huffman') {
    const queue = [...leaves];
    while (queue.length > 1) {
      queue.sort((a, b) => a.weight - b.weight || a.id - b.id);
      const left = queue.shift()!,
        right = queue.shift()!,
        weight = left.weight + right.weight;
      steps.push({ left: label(left), right: label(right), weight });
      queue.push({ left, right, weight, id: serial++ });
    }
    root = queue[0];
  } else {
    const sorted = [...leaves].sort((a, b) => b.weight - a.weight || a.id - b.id);
    const divide = (nodes: CodeNode[], prefix: string): CodeNode => {
      if (nodes.length === 1) return nodes[0];
      const total = nodes.reduce((s, n) => s + n.weight, 0);
      let sum = 0,
        best = Infinity,
        split = 1;
      for (let i = 1; i < nodes.length; i++) {
        sum += nodes[i - 1].weight;
        const d = Math.abs(total - 2 * sum);
        if (d < best) {
          best = d;
          split = i;
        }
      }
      const l = nodes.slice(0, split),
        r = nodes.slice(split);
      steps.push({
        left: l.map(label).join(' '),
        right: r.map(label).join(' '),
        weight: total,
        prefix,
      });
      return {
        left: divide(l, prefix + '0'),
        right: divide(r, prefix + '1'),
        weight: total,
        id: serial++,
      };
    };
    root = divide(sorted, '');
  }
  const walk = (n: CodeNode, prefix: string) => {
    if (n.symbol !== undefined) codes[n.symbol] = prefix || '0';
    else {
      walk(n.left!, prefix + '0');
      walk(n.right!, prefix + '1');
    }
  };
  walk(root, '');
  const encoded = Array.from(text)
      .map((c) => codes[c])
      .join(''),
    count = Array.from(text).length;
  return {
    root,
    codes,
    steps,
    encoded,
    rows: freq.map(([symbol, weight]) => ({
      symbol,
      weight,
      p: weight / count,
      code: codes[symbol],
    })),
    entropy: entropy(freq.map((v) => v[1] / count)),
    average: encoded.length / count,
    payload: encoded.length,
    utf8: new TextEncoder().encode(text).length * 8,
  };
}
export function decode(encoded: string, codes: Record<string, string>) {
  binary(encoded, 8192, true);
  const entries = Object.entries(codes);
  if (
    !entries.length ||
    entries.some(([, c]) => !c || /[^01]/.test(c)) ||
    entries.some(([s, c]) => entries.some(([t, d]) => s !== t && d.startsWith(c)))
  )
    return fail('invalidCode');
  const reverse = new Map(entries.map(([s, c]) => [c, s]));
  let pending = '',
    out = '';
  for (const bit of encoded) {
    pending += bit;
    if (reverse.has(pending)) {
      out += reverse.get(pending);
      pending = '';
    } else if (!entries.some(([, c]) => c.startsWith(pending))) return fail('invalidCode');
  }
  if (pending) return fail('invalidCode');
  return out;
}
export const parityPosition = (p: number) => (p & (p - 1)) === 0;
export function hamming(data: string) {
  binary(data, 32);
  let r = 0;
  while (2 ** r < data.length + r + 1) r++;
  const n = data.length + r,
    word = Array<number>(n).fill(0);
  let i = 0;
  for (let p = 1; p <= n; p++) if (!parityPosition(p)) word[p - 1] = Number(data[i++]);
  for (let p = 1; p <= n; p *= 2) {
    let value = 0;
    for (let j = 1; j <= n; j++) if (j & p) value ^= word[j - 1];
    word[p - 1] = value;
  }
  return word.join('');
}
export function checkHamming(received: string) {
  binary(received, 38);
  let syndrome = 0;
  for (let j = 1; j <= received.length; j++) if (received[j - 1] === '1') syndrome ^= j;
  const corrected = received.split('');
  if (syndrome > received.length) return { syndrome, corrected: received, data: null };
  if (syndrome) corrected[syndrome - 1] = corrected[syndrome - 1] === '1' ? '0' : '1';
  return {
    syndrome,
    corrected: corrected.join(''),
    data: corrected.filter((_, i) => !parityPosition(i + 1)).join(''),
  };
}
export type Machine = 'ends' | 'starts' | 'even';
export function transition(machine: Machine, state: number, bit: string) {
  if (machine === 'ends') return Number(bit);
  if (machine === 'even') return bit === '1' ? 1 - state : state;
  return state === 0 ? (bit === '1' ? 1 : 2) : state;
}
export function automaton(text: string, machine: Machine) {
  binary(text, 128, true);
  const states = [0];
  for (const c of text) states.push(transition(machine, states.at(-1)!, c));
  return { states, accepted: states.at(-1) === (machine === 'even' ? 0 : 1) };
}
export function gray(width: number) {
  if (!Number.isInteger(width) || width < 1 || width > 8) return fail('invalidWidth');
  return Array.from({ length: 2 ** width }, (_, i) => ({
    index: i,
    binary: bits(i, width),
    gray: bits(i ^ (i >> 1), width),
  }));
}
export function inverseGray(value: number) {
  let n = value;
  while ((value >>= 1)) n ^= value;
  return n;
}
