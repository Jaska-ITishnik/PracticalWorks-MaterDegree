import { describe, it, expect } from 'vitest';
import {
  quantize,
  simulateAdc,
  signal,
  pdfExample,
  defaultAdc,
  validateAdc,
} from '../src/algorithms/adc';
describe('configurable endpoint-inclusive ADC', () => {
  it('maps endpoints and clips overflow at every supported width', () => {
    for (let b = 1; b <= 12; b++) {
      expect(quantize(-5, b).index).toBe(0);
      expect(quantize(5, b).index).toBe(2 ** b - 1);
      expect(quantize(-6, b)).toMatchObject({ index: 0, quantized: -5, clipped: true, error: 1 });
      expect(quantize(6, b)).toMatchObject({
        index: 2 ** b - 1,
        quantized: 5,
        clipped: true,
        error: -1,
      });
    }
  });
  it('uses higher-level midpoint ties and fixed-width unsigned codes', () => {
    expect(quantize(0, 1)).toMatchObject({ index: 1, quantized: 5, code: '1' });
    expect(quantize(-1e-8, 1).index).toBe(0);
    expect(quantize(1e-8, 1).index).toBe(1);
    expect(quantize(0, 4).index).toBe(8);
    expect(quantize(-5, 12).code).toBe('000000000000');
  });
  it('keeps nonclipped error within half a step and codes consistent', () => {
    for (const b of [1, 2, 4, 8, 12])
      for (let i = 0; i <= 200; i++) {
        const sample = quantize(-5 + i * 0.05, b);
        expect(Math.abs(sample.error)).toBeLessThanOrEqual(5 / (2 ** b - 1) + 1e-12);
        expect(parseInt(sample.code, 2)).toBe(sample.index);
        expect(sample.code.length).toBe(b);
        expect(sample.quantized).toBeCloseTo(-5 + (sample.index * 10) / (2 ** b - 1), 10);
      }
  });
  it('samples a one-second half-open interval and warns at/below Nyquist', () => {
    const r = simulateAdc(defaultAdc);
    expect(r.samples).toHaveLength(16);
    expect(r.samples[15].time).toBe(15 / 16);
    expect(r.samples[2].value).toBeCloseTo(4);
    expect(r.aliasing).toBe(false);
    expect(simulateAdc({ ...defaultAdc, sampling: 4 }).aliasing).toBe(true);
    expect(simulateAdc({ ...defaultAdc, sampling: 3 }).aliasing).toBe(true);
    expect(simulateAdc({ ...defaultAdc, sampling: 4, amplitude: 0 }).aliasing).toBe(false);
    expect(simulateAdc({ ...defaultAdc, sampling: 512 }).samples).toHaveLength(512);
  });
  it('generates a triangular wave with correct quarter-cycle values', () => {
    const c = { ...defaultAdc, wave: 'triangle' as const, frequency: 1 };
    expect(signal(c, 0)).toBeCloseTo(0);
    expect(signal(c, 0.25)).toBeCloseTo(4);
    expect(signal(c, 0.5)).toBeCloseTo(0);
    expect(signal(c, 0.75)).toBeCloseTo(-4);
  });
  it('rejects nonfinite, fractional, excessive and invalid inputs', () => {
    for (const patch of [
      { frequency: NaN },
      { frequency: 0 },
      { amplitude: -1 },
      { amplitude: Infinity },
      { sampling: 0 },
      { sampling: 1.5 },
      { sampling: 513 },
      { bits: 0 },
      { bits: 13 },
      { bits: 2.5 },
    ]) {
      const c = { ...defaultAdc, ...patch };
      expect(validateAdc(c)).toBe(false);
      expect(() => simulateAdc(c)).toThrow(RangeError);
    }
    expect(() => quantize(Infinity, 4)).toThrow();
  });
});
describe('PDF ADC-01 teaching fixture', () => {
  it('preserves source rounding without pretending to use configurable ADC levels or timestamps', () => {
    const rows = pdfExample();
    expect(rows.map((r) => r.quantized)).toEqual([0, 1, 3, 3, 3, 1]);
    expect(rows.map((r) => r.code)).toEqual(['0000', '0001', '0011', '0011', '0011', '0001']);
    expect(rows.every((r) => r.time === null)).toBe(true);
    expect(rows[4].error).toBe(0.5);
    expect(quantize(2.5, 4).quantized).not.toBe(3);
  });
});
