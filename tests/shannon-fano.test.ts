import { describe, it, expect } from 'vitest';
import {
  buildShannonFano,
  decodeShannonFano,
  pdfFanoText,
  FanoError,
} from '../src/algorithms/shannonFano';
describe('deterministic Shannon-Fano', () => {
  it('matches the PDF dyadic example', () => {
    const r = buildShannonFano(pdfFanoText);
    expect(r.rows.map((r) => r.count)).toEqual([4, 4, 2, 2, 1, 1, 1, 1]);
    expect(r.rows.map((r) => r.code)).toEqual([
      '00',
      '01',
      '100',
      '101',
      '1100',
      '1101',
      '1110',
      '1111',
    ]);
    expect(r.entropy).toBe(2.75);
    expect(r.average).toBe(2.75);
    expect(r.payloadBits).toBe(44);
    expect(r.steps).toHaveLength(7);
  });
  it('orders count ties by numeric code point and split ties by earliest boundary', () => {
    const a = buildShannonFano('EDCBA');
    expect(a.rows.map((r) => r.symbol)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(a.steps[0].left).toEqual(['A', 'B']);
    expect(a.steps[0].right).toEqual(['C', 'D', 'E']);
    expect(a.rows).toEqual(buildShannonFano('ABCDE').rows);
    expect(buildShannonFano('😀\uE000').rows.map((r) => r.symbol)).toEqual(['\uE000', '😀']);
  });
  it('creates nonempty groups at minimum count difference', () => {
    const r = buildShannonFano(
      'A'.repeat(35) + 'B'.repeat(17) + 'C'.repeat(17) + 'D'.repeat(16) + 'E'.repeat(15),
    );
    expect(r.average).toBeCloseTo(2.31);
    for (const step of r.steps) {
      expect(step.left.length).toBeGreaterThan(0);
      expect(step.right.length).toBeGreaterThan(0);
      const symbols = [...step.left, ...step.right];
      const counts = symbols.map((s) => r.rows.find((row) => row.symbol === s)!.count);
      const total = counts.reduce((a, b) => a + b, 0);
      const diffs = counts
        .slice(0, -1)
        .map((_, i) => Math.abs(total - 2 * counts.slice(0, i + 1).reduce((a, b) => a + b, 0)));
      expect(Math.abs(step.leftWeight - step.rightWeight)).toBe(Math.min(...diffs));
    }
  });
  it('is prefix-free and round-trips messages including emoji and combining marks', () => {
    for (const text of [
      'hello world',
      'O‘zbekcha Русский 😀😀',
      'e\u0301é😀\n\t ',
      '01010101',
      pdfFanoText,
      ...Array.from({ length: 16 }, (_, k) =>
        Array.from({ length: 100 }, (_, i) =>
          String.fromCharCode(65 + ((i * i + k * i) % 16)),
        ).join(''),
      ),
    ]) {
      const r = buildShannonFano(text);
      for (const a of r.rows)
        for (const b of r.rows) if (a !== b) expect(b.code.startsWith(a.code)).toBe(false);
      expect(decodeShannonFano(r.encoded, r.root)).toBe(text);
      expect(r.payloadBits).toBe(r.rows.reduce((s, row) => s + row.count * row.code.length, 0));
      expect(r.average * r.symbolCount).toBeCloseTo(r.payloadBits);
    }
  });
  it('treats literal code points separately with no normalization', () => {
    const r = buildShannonFano('e\u0301é😀');
    expect(r.symbolCount).toBe(4);
    expect(r.rows).toHaveLength(4);
    expect(decodeShannonFano(r.encoded, r.root)).toBe('e\u0301é😀');
  });
  it('handles empty and one-symbol input', () => {
    const empty = buildShannonFano('');
    expect(empty.root).toBeNull();
    expect(empty.payloadBits).toBe(0);
    expect(decodeShannonFano('', null)).toBe('');
    const single = buildShannonFano('😀😀😀');
    expect(single.rows[0].code).toBe('0');
    expect(single.encoded).toBe('000');
    expect(single.entropy).toBe(0);
    expect(single.average).toBe(1);
    expect(decodeShannonFano('000', single.root)).toBe('😀😀😀');
    expect(() => decodeShannonFano('1', single.root)).toThrow(FanoError);
  });
  it('rejects excessive alphabets/messages and invalid or incomplete decoder input', () => {
    expect(() => buildShannonFano('a'.repeat(2049))).toThrow();
    expect(buildShannonFano('😀'.repeat(2048)).symbolCount).toBe(2048);
    expect(() =>
      buildShannonFano(Array.from({ length: 33 }, (_, i) => String.fromCodePoint(65 + i)).join('')),
    ).toThrow();
    const r = buildShannonFano(pdfFanoText);
    for (const text of ['x', '00 01', '2']) expect(() => decodeShannonFano(text, r.root)).toThrow();
    expect(() => decodeShannonFano('1', r.root)).toThrow();
    expect(() => decodeShannonFano('0'.repeat(65537), r.root)).toThrow();
    expect(() => decodeShannonFano('0', null)).toThrow();
  });
});
