import { describe, it, expect } from 'vitest';
import {
  measureEntropy,
  measureMutualInformation,
  parseObservations,
  pdfX,
  pdfY,
  InformationError,
} from '../src/algorithms/information';
const distribution = (p: number[]) => p.map((probability, i) => ({ name: String(i), probability }));
describe('entropy in bits', () => {
  it('matches the PDF entropy and both grade distributions', () => {
    expect(measureEntropy(distribution([0.2, 0.3, 0.1, 0.4])).bits).toBeCloseTo(
      1.8464393446710154,
      12,
    );
    expect(measureEntropy(distribution([0.5, 0.3, 0.1, 0.1])).bits).toBeCloseTo(
      1.6854752972273346,
      12,
    );
    expect(measureEntropy(distribution([0.1, 0.2, 0.4, 0.3])).bits).toBeCloseTo(
      1.8464393446710154,
      12,
    );
  });
  it('handles uniform distributions, certainty and zero contributions', () => {
    expect(measureEntropy(distribution([0.25, 0.25, 0.25, 0.25])).bits).toBe(2);
    expect(measureEntropy(distribution([1, 0, 0, 0])).bits).toBe(0);
    expect(measureEntropy(distribution([0, 1])).rows[0].contribution).toBe(0);
    expect(measureEntropy(distribution([1])).bits).toBe(0);
  });
  it('uses the defined sum tolerance without normalization', () => {
    expect(measureEntropy(distribution([0.5, 0.5000000005])).sum).toBe(0.5000000005 + 0.5);
    expect(() => measureEntropy(distribution([0.5, 0.500000002]))).toThrow(InformationError);
  });
  it('rejects negative, nonfinite, excessive and invalid distributions', () => {
    for (const p of [[-0.1, 1.1], [NaN, 1], [Infinity], [0.2, 0.2], [], [1.1]])
      expect(() => measureEntropy(distribution(p))).toThrow();
    expect(() => measureEntropy([{ name: '', probability: 1 }])).toThrow();
    expect(() =>
      measureEntropy([
        { name: 'A', probability: 0.5 },
        { name: ' A ', probability: 0.5 },
      ]),
    ).toThrow();
    expect(() => measureEntropy(distribution(Array(33).fill(1 / 33)))).toThrow();
  });
});
describe('empirical mutual information', () => {
  it('matches PDF counts, marginals, bits and sklearn-equivalent nats', () => {
    const m = measureMutualInformation(pdfX, pdfY);
    expect(m.bits).toBeCloseTo(0.007214618474517421, 12);
    expect(m.nats).toBeCloseTo(0.005000792454427444, 12);
    expect(m.cells.map((c) => c.count)).toEqual([2, 2, 3, 2]);
    expect(m.xMarginals.map((c) => c.count)).toEqual([4, 5]);
    expect(m.yMarginals.map((c) => c.count)).toEqual([5, 4]);
    expect(m.cells.reduce((s, c) => s + c.probability, 0)).toBeCloseTo(1);
  });
  it('finds independence and perfect shared information', () => {
    const x = ['0', '0', '1', '1'];
    expect(measureMutualInformation(x, ['0', '1', '0', '1']).bits).toBe(0);
    const identical = measureMutualInformation(x, x);
    expect(identical.bits).toBe(1);
    expect(identical.cells.filter((c) => !c.count).every((c) => c.contribution === 0)).toBe(true);
    expect(measureMutualInformation(['a', 'a'], ['x', 'y']).bits).toBe(0);
  });
  it('is symmetric and invariant to category labels', () => {
    expect(measureMutualInformation(pdfY, pdfX).bits).toBeCloseTo(
      measureMutualInformation(pdfX, pdfY).bits,
      12,
    );
    expect(
      measureMutualInformation(
        pdfX.map((x) => (x === '1' ? 'α' : 'β')),
        pdfY,
      ).bits,
    ).toBeCloseTo(measureMutualInformation(pdfX, pdfY).bits, 12);
  });
  it('rejects empty, mismatched or excessive inputs', () => {
    for (const [x, y] of [
      [[], []],
      [['a'], []],
      [[''], ['x']],
      [Array(513).fill('a'), Array(513).fill('b')],
      [Array.from({ length: 17 }, (_, i) => String(i)), Array(17).fill('x')],
    ])
      expect(() => measureMutualInformation(x, y)).toThrow(InformationError);
  });
  it('parses literal paired data and rejects empty fields', () => {
    expect(parseObservations('[1, 0, 1]')).toEqual(['1', '0', '1']);
    expect(parseObservations('A;B C')).toEqual(['A', 'B', 'C']);
    expect(parseObservations('  ')).toEqual([]);
    for (const text of ['1,,0', '1,', ';a', 'a; ;b'])
      expect(() => parseObservations(text)).toThrow();
  });
});
