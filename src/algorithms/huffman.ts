/** Deterministic Huffman coding of literal Unicode code points, matching the Shannon–Fano lab. */
export type HuffmanIssue = 'length' | 'alphabet' | 'binary' | 'incomplete' | 'path' | 'storage';
export class HuffmanError extends Error {
  constructor(public readonly issue: HuffmanIssue) {
    super(issue);
  }
}
export type HuffmanNode = {
  id: number;
  weight: number;
  minPoint: number;
  symbol?: string;
  left?: HuffmanNode;
  right?: HuffmanNode;
};
export type HuffmanStep = {
  left: HuffmanNode;
  right: HuffmanNode;
  parent: HuffmanNode;
  queue: HuffmanNode[];
};
export type HuffmanRow = { symbol: string; count: number; probability: number; code: string };
export const compareHuffman = (a: HuffmanNode, b: HuffmanNode) =>
  a.weight - b.weight || a.minPoint - b.minPoint || a.id - b.id;
export function buildHuffman(text: string) {
  const symbols = Array.from(text);
  if (symbols.length > 2048) throw new HuffmanError('length');
  const counts = new Map<string, number>();
  for (const s of symbols) counts.set(s, (counts.get(s) ?? 0) + 1);
  if (counts.size > 32) throw new HuffmanError('alphabet');
  let sequence = 0;
  const initial = [...counts]
    .sort((a, b) => a[0].codePointAt(0)! - b[0].codePointAt(0)!)
    .map(
      ([symbol, weight]) =>
        ({ symbol, weight, minPoint: symbol.codePointAt(0)!, id: sequence++ }) as HuffmanNode,
    )
    .sort(compareHuffman);
  let queue = [...initial];
  const steps: HuffmanStep[] = [];
  while (queue.length > 1) {
    const [left, right, ...remaining] = queue;
    const parent: HuffmanNode = {
      id: sequence++,
      weight: left.weight + right.weight,
      minPoint: Math.min(left.minPoint, right.minPoint),
      left,
      right,
    };
    queue = [...remaining, parent].sort(compareHuffman);
    steps.push({ left, right, parent, queue: [...queue] });
  }
  const root = queue[0] ?? null,
    codes = new Map<string, string>();
  function walk(node: HuffmanNode, prefix: string) {
    if (node.symbol !== undefined) {
      codes.set(node.symbol, prefix || '0');
      return;
    }
    walk(node.left!, prefix + '0');
    walk(node.right!, prefix + '1');
  }
  if (root) walk(root, '');
  const rows: HuffmanRow[] = [...counts]
    .map(([symbol, count]) => ({
      symbol,
      count,
      probability: count / symbols.length,
      code: codes.get(symbol)!,
    }))
    .sort((a, b) => b.count - a.count || a.symbol.codePointAt(0)! - b.symbol.codePointAt(0)!);
  const encoded = symbols.map((s) => codes.get(s)!).join('');
  return {
    root,
    initial,
    steps,
    rows,
    encoded,
    symbolCount: symbols.length,
    payloadBits: encoded.length,
    entropy: rows.reduce((s, r) => s - r.probability * Math.log2(r.probability), 0),
    average: rows.reduce((s, r) => s + r.probability * r.code.length, 0),
  };
}
export function decodeHuffman(bits: string, root: HuffmanNode | null) {
  if (bits.length > 65536) throw new HuffmanError('length');
  if (/[^01]/.test(bits)) throw new HuffmanError('binary');
  if (!root) {
    if (bits) throw new HuffmanError('path');
    return '';
  }
  if (root.symbol !== undefined) {
    if (bits.includes('1')) throw new HuffmanError('path');
    return root.symbol.repeat(bits.length);
  }
  const output: string[] = [];
  let node = root;
  for (const bit of bits) {
    const next = bit === '0' ? node.left : node.right;
    if (!next) throw new HuffmanError('path');
    node = next;
    if (node.symbol !== undefined) {
      output.push(node.symbol);
      node = root;
    }
  }
  if (node !== root) throw new HuffmanError('incomplete');
  return output.join('');
}
/** IHLB v1: 15-byte header, K*(u32 code point,u32 frequency), MSB-first payload. Big-endian integers. */
export function serializeHuffman(text: string) {
  const result = buildHuffman(text),
    entries = [...result.rows].sort((a, b) => a.symbol.codePointAt(0)! - b.symbol.codePointAt(0)!);
  const metadataBytes = 15 + 8 * entries.length,
    payloadBytes = Math.ceil(result.payloadBits / 8),
    paddingBits = payloadBytes * 8 - result.payloadBits;
  const bytes = new Uint8Array(metadataBytes + payloadBytes),
    v = new DataView(bytes.buffer);
  bytes.set([73, 72, 76, 66, 1]);
  v.setUint32(5, result.symbolCount);
  v.setUint16(9, entries.length);
  v.setUint32(11, result.payloadBits);
  entries.forEach((entry, i) => {
    v.setUint32(15 + i * 8, entry.symbol.codePointAt(0)!);
    v.setUint32(19 + i * 8, entry.count);
  });
  for (let i = 0; i < result.encoded.length; i++)
    if (result.encoded[i] === '1') bytes[metadataBytes + (i >> 3)] |= 1 << (7 - (i % 8));
  return {
    bytes,
    metadataBytes,
    payloadBytes,
    paddingBits,
    totalBytes: bytes.length,
    originalUtf8Bytes: new TextEncoder().encode(text).length,
  };
}
export function deserializeHuffman(bytes: Uint8Array) {
  const invalid = (): never => {
    throw new HuffmanError('storage');
  };
  if (
    bytes.length < 15 ||
    bytes[0] !== 73 ||
    bytes[1] !== 72 ||
    bytes[2] !== 76 ||
    bytes[3] !== 66 ||
    bytes[4] !== 1
  )
    return invalid();
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength),
    count = v.getUint32(5),
    k = v.getUint16(9),
    bits = v.getUint32(11),
    offset = 15 + 8 * k;
  if (count > 2048 || k > 32 || bits > 65536 || bytes.length !== offset + Math.ceil(bits / 8))
    return invalid();
  const entries: { symbol: string; count: number }[] = [];
  let previous = -1;
  for (let i = 0; i < k; i++) {
    const point = v.getUint32(15 + 8 * i),
      n = v.getUint32(19 + 8 * i);
    if (point > 0x10ffff || point <= previous || !n || n > 2048) return invalid();
    previous = point;
    entries.push({ symbol: String.fromCodePoint(point), count: n });
  }
  if (entries.reduce((sum, e) => sum + e.count, 0) !== count) return invalid();
  if (bits % 8 && bytes[bytes.length - 1] & ((1 << (8 - (bits % 8))) - 1)) return invalid();
  const tree = buildHuffman(entries.map((e) => e.symbol.repeat(e.count)).join(''));
  let stream = '';
  for (let i = 0; i < bits; i++) stream += String((bytes[offset + (i >> 3)] >> (7 - (i % 8))) & 1);
  let decoded: string;
  try {
    decoded = decodeHuffman(stream, tree.root);
  } catch {
    return invalid();
  }
  const actual = buildHuffman(decoded);
  if (actual.symbolCount !== count || actual.payloadBits !== bits || actual.rows.length !== k)
    return invalid();
  const frequencies = new Map(actual.rows.map((r) => [r.symbol, r.count]));
  if (entries.some((e) => frequencies.get(e.symbol) !== e.count)) return invalid();
  return decoded;
}
export const pdfHuffmanText =
  'A'.repeat(20) +
  'B'.repeat(17) +
  'C'.repeat(6) +
  'D'.repeat(3) +
  'E'.repeat(2) +
  'F'.repeat(2) +
  'G'.repeat(2) +
  'HIJ';
