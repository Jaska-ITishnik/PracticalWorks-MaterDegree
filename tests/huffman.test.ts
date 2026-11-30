import { describe, it, expect } from 'vitest';
import {
  buildHuffman,
  decodeHuffman,
  compareHuffman,
  serializeHuffman,
  deserializeHuffman,
  pdfHuffmanText,
  type HuffmanNode,
} from '../src/algorithms/huffman';
import { buildShannonFano } from '../src/algorithms/shannonFano';
describe('deterministic Huffman coding', () => {
  it('matches PDF total and merge cost', () => {
    const r = buildHuffman(pdfHuffmanText);
    expect(r.symbolCount).toBe(55);
    expect(r.payloadBits).toBe(140);
    expect(r.root?.weight).toBe(55);
    expect(r.steps).toHaveLength(9);
    expect(r.steps.reduce((sum, s) => sum + s.parent.weight, 0)).toBe(140);
    expect(r.average * 55).toBeCloseTo(140);
  });
  it('merges exactly the two minimum queue nodes and maintains tree invariants', () => {
    const r = buildHuffman(pdfHuffmanText);
    let queue = r.initial;
    for (const step of r.steps) {
      expect(step.left).toBe(queue[0]);
      expect(step.right).toBe(queue[1]);
      expect(step.parent.weight).toBe(step.left.weight + step.right.weight);
      expect(step.parent.left).toBe(step.left);
      expect(step.parent.right).toBe(step.right);
      expect(step.queue).toEqual([...queue.slice(2), step.parent].sort(compareHuffman));
      queue = step.queue;
    }
    const walk = (n: HuffmanNode): number => {
      if (n.symbol !== undefined) return n.weight;
      expect(n.left).toBeTruthy();
      expect(n.right).toBeTruthy();
      const sum = walk(n.left!) + walk(n.right!);
      expect(sum).toBe(n.weight);
      return sum;
    };
    walk(r.root!);
  });
  it('is deterministic under symbol and internal-node ties', () => {
    const r = buildHuffman('ABCD');
    expect(r.rows.map((r) => r.code)).toEqual(['00', '01', '10', '11']);
    expect(buildHuffman('DCBA').rows).toEqual(r.rows);
    const internal = buildHuffman('AABBcd');
    expect(internal.steps[0].parent.minPoint).toBe('c'.codePointAt(0));
    expect(internal.steps[1].left.symbol).toBe('A');
    expect(internal.steps[1].right.symbol).toBe('B');
    expect(buildHuffman('😀\uE000').initial.map((n) => n.symbol)).toEqual(['\uE000', '😀']);
  });
  it('generates prefix-free codes with round trips and consistent weighted lengths', () => {
    for (const text of [
      pdfHuffmanText,
      'hello huffman',
      'O‘zbek Русский 😀\n e\u0301é',
      ...Array.from({ length: 20 }, (_, k) =>
        Array.from({ length: 100 }, (_, i) =>
          String.fromCharCode(65 + ((i * i + k * i) % 12)),
        ).join(''),
      ),
    ]) {
      const r = buildHuffman(text);
      for (const a of r.rows)
        for (const b of r.rows) if (a !== b) expect(b.code.startsWith(a.code)).toBe(false);
      expect(decodeHuffman(r.encoded, r.root)).toBe(text);
      expect(r.payloadBits).toBe(r.rows.reduce((s, row) => s + row.count * row.code.length, 0));
      expect(r.average).toBeLessThanOrEqual(buildShannonFano(text).average + 1e-12);
    }
  });
  it('matches independently enumerated optimal merge cost for small distributions', () => {
    function optimal(weights: number[]): number {
      if (weights.length === 1) return 0;
      let best = Infinity;
      for (let i = 0; i < weights.length; i++)
        for (let j = i + 1; j < weights.length; j++) {
          const merged = weights[i] + weights[j];
          best = Math.min(
            best,
            merged + optimal([...weights.filter((_, k) => k !== i && k !== j), merged]),
          );
        }
      return best;
    }
    for (const weights of [
      [1, 1],
      [1, 2, 3],
      [2, 3, 4, 5],
      [1, 1, 2, 3, 5],
    ]) {
      const text = weights.map((n, i) => String.fromCharCode(65 + i).repeat(n)).join('');
      expect(buildHuffman(text).payloadBits).toBe(optimal(weights));
    }
  });
  it('handles empty and single-symbol conventions', () => {
    expect(buildHuffman('').root).toBeNull();
    expect(decodeHuffman('', null)).toBe('');
    const r = buildHuffman('😀😀😀');
    expect(r.symbolCount).toBe(3);
    expect(r.rows).toHaveLength(1);
    expect(r.encoded).toBe('000');
    expect(r.entropy).toBe(0);
    expect(r.average).toBe(1);
    expect(decodeHuffman(r.encoded, r.root)).toBe('😀😀😀');
    expect(() => decodeHuffman('1', r.root)).toThrow();
  });
  it('rejects invalid/truncated bits and oversized text/alphabets', () => {
    expect(() => buildHuffman('a'.repeat(2049))).toThrow();
    expect(buildHuffman('😀'.repeat(2048)).symbolCount).toBe(2048);
    expect(() =>
      buildHuffman(Array.from({ length: 33 }, (_, i) => String.fromCharCode(65 + i)).join('')),
    ).toThrow();
    const r = buildHuffman(pdfHuffmanText);
    expect(() => decodeHuffman('01x', r.root)).toThrow();
    expect(() => decodeHuffman('1', r.root)).toThrow();
    expect(() => decodeHuffman('0'.repeat(65537), r.root)).toThrow();
    expect(() => decodeHuffman('0', null)).toThrow();
  });
});
describe('IHLB v1 code-point teaching storage', () => {
  it('accounts for metadata, packed bytes and padding exactly', () => {
    const s = serializeHuffman(pdfHuffmanText);
    expect(s).toMatchObject({
      originalUtf8Bytes: 55,
      metadataBytes: 95,
      payloadBytes: 18,
      paddingBits: 4,
      totalBytes: 113,
    });
    expect(s.bytes.length).toBe(113);
    expect(deserializeHuffman(s.bytes)).toBe(pdfHuffmanText);
  });
  it('round trips Unicode, empty, singleton and offset byte views', () => {
    for (const text of ['', '😀😀', 'e\u0301é O‘zbek Русский', pdfHuffmanText]) {
      const s = serializeHuffman(text),
        buffer = new Uint8Array(s.bytes.length + 7);
      buffer.set(s.bytes, 3);
      expect(deserializeHuffman(buffer.subarray(3, 3 + s.bytes.length))).toBe(text);
    }
  });
  it('rejects corrupt headers, counts, padding and truncated storage', () => {
    const s = serializeHuffman(pdfHuffmanText);
    for (const bytes of [
      s.bytes.slice(0, 10),
      s.bytes.slice(0, -1),
      new Uint8Array([...s.bytes, 0]),
    ])
      expect(() => deserializeHuffman(bytes)).toThrow();
    for (const index of [0, 4, 8, 22, s.bytes.length - 1]) {
      const corrupt = s.bytes.slice();
      corrupt[index] ^= 1;
      expect(() => deserializeHuffman(corrupt)).toThrow();
    }
  });
});
