import { describe, expect, it } from 'vitest';
import {
  GrayError,
  bits,
  distance,
  fromGray,
  fromGrayLadder,
  graySequence,
  parseBits,
  reflectionStages,
  toGray,
  toGrayLadder,
} from '../src/algorithms/gray';

describe('reflected Gray code', () => {
  it('matches the PDF sequences for orders 2 and 3', () => {
    expect(graySequence(2)).toEqual(['00', '01', '11', '10']);
    expect(graySequence(3)).toEqual(['000', '001', '011', '010', '110', '111', '101', '100']);
  });
  it('builds each order by prefixing 0 to G(n-1) and 1 to its mirror', () => {
    const stage = reflectionStages(3)[2];
    expect(stage.previous).toEqual(['00', '01', '11', '10']);
    expect(stage.top).toEqual(['000', '001', '011', '010']);
    expect(stage.bottom).toEqual(['110', '111', '101', '100']);
  });
  it('has unique codes, one-bit neighbours (also cyclically) and equals b XOR (b >> 1)', () => {
    for (let n = 1; n <= 10; n++) {
      const seq = graySequence(n);
      expect(seq).toHaveLength(2 ** n);
      expect(new Set(seq).size).toBe(2 ** n);
      for (let i = 0; i < seq.length; i++) {
        expect(distance(seq[i], seq[(i + 1) % seq.length])).toBe(1);
        expect(seq[i]).toBe(bits(toGray(i, n), n));
        expect(fromGray(toGray(i, n), n)).toBe(i);
      }
    }
  });
  it('gives the PDF value G(4) = 6 and shows the XOR ladders', () => {
    expect(toGray(4, 3)).toBe(6);
    expect(toGrayLadder(4, 3)).toEqual({ binary: '100', shifted: '010', gray: '110' });
    expect(fromGrayLadder(6, 3)).toEqual({ gray: '110', binary: '100', value: 4 });
  });
  it('validates order, values and bit strings', () => {
    expect(() => graySequence(0)).toThrow(GrayError);
    expect(() => graySequence(11)).toThrow(GrayError);
    expect(() => toGray(8, 3)).toThrow(GrayError);
    expect(() => toGray(-1, 3)).toThrow(GrayError);
    expect(() => parseBits('10a', 3)).toThrow(GrayError);
    expect(() => parseBits('10', 3)).toThrow(GrayError);
    expect(parseBits('110', 3)).toBe(6);
  });
});
